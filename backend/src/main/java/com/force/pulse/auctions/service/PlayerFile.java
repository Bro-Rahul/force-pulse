package com.force.pulse.auctions.service;

import com.force.pulse.auctions.model.PlayerField;
import com.force.pulse.auctions.model.BidStep;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.multipart.MultipartFile;

/** Reads players from an Excel (.xlsx) or CSV file whose first row names the columns. */
public final class PlayerFile {

    static final List<String> COLUMNS = List.of("Name", "Category", "Role", "Base price", "Previous team");
    private static final int MAX_ROWS = 1000;

    private PlayerFile() {
    }

    /** number is the row in the file. mistake is null when the row can be used. */
    public record Row(int number, String name, String category, String role, Long basePrice, String previousTeam,
            Map<String, String> details, String mistake) {
    }

    static List<Row> read(MultipartFile file, List<PlayerField> fields) {
        String fileName = String.valueOf(file.getOriginalFilename()).toLowerCase(Locale.ROOT);
        Map<Integer, List<String>> lines;
        try {
            if (fileName.endsWith(".xlsx"))
                lines = readExcel(file);
            else if (fileName.endsWith(".csv"))
                lines = readCsv(new String(file.getBytes(), StandardCharsets.UTF_8));
            else
                throw new IllegalArgumentException("Choose an .xlsx or .csv file");
        } catch (IOException | org.apache.poi.UnsupportedFileFormatException | org.apache.poi.ooxml.POIXMLException
                | org.apache.poi.openxml4j.exceptions.OpenXML4JRuntimeException e) {
            throw new IllegalArgumentException("This file can't be read. Save it as .xlsx or .csv and try again.");
        }
        return toRows(lines, fields);
    }

    private static List<Row> toRows(Map<Integer, List<String>> lines, List<PlayerField> fields) {
        List<Integer> numbers = lines.keySet().stream().sorted()
                .filter(number -> lines.get(number).stream().anyMatch(value -> !value.isBlank())).toList();
        if (numbers.isEmpty())
            throw new IllegalArgumentException("The file is empty");
        Map<String, Integer> columns = new HashMap<>();
        List<String> header = lines.get(numbers.getFirst());
        for (int i = 0; i < header.size(); i++)
            columns.putIfAbsent(header.get(i).trim().toLowerCase(Locale.ROOT), i);
        if (!columns.containsKey("name"))
            throw new IllegalArgumentException("The first row must name the columns: " + String.join(", ", COLUMNS));
        if (numbers.size() == 1)
            throw new IllegalArgumentException("The file has no players");
        if (numbers.size() - 1 > MAX_ROWS)
            throw new IllegalArgumentException("Add up to " + MAX_ROWS + " players at a time");

        List<Row> rows = new ArrayList<>();
        for (int number : numbers.subList(1, numbers.size())) {
            List<String> line = lines.get(number);
            Map<String, String> details = new HashMap<>();
            for (PlayerField field : fields) {
                String value = value(line, columns.get(field.label().toLowerCase(Locale.ROOT)));
                if (value != null)
                    details.put(field.key(), value);
            }
            rows.add(toRow(number, value(line, columns.get("name")), value(line, columns.get("category")),
                    value(line, columns.get("role")), value(line, columns.get("base price")),
                    value(line, columns.get("previous team")), details));
        }
        return rows;
    }

    private static Row toRow(int number, String name, String category, String role, String price, String previousTeam,
            Map<String, String> details) {
        String mistake = null;
        Long basePrice = null;
        if (name == null)
            mistake = "the name is missing";
        else if (name.length() > 100)
            mistake = "the name is too long";
        else if (category != null && category.length() > 50)
            mistake = "the category is too long";
        else if (role != null && role.length() > 50)
            mistake = "the role is too long";
        else if (details.values().stream().anyMatch(value -> value.length() > 40))
            mistake = "a detail is longer than 40 characters";
        if (mistake == null && price != null) {
            String digits = price.replaceAll("[\u20B9,\\s]", "");
            if (digits.matches("\\d{1,13}(\\.0+)?"))
                basePrice = new BigDecimal(digits).longValue();
            if (basePrice == null || basePrice < 1 || basePrice > BidStep.MAX_MONEY)
                mistake = "\"" + (price.length() > 20 ? price.substring(0, 20) + "…" : price)
                        + "\" isn't a whole rupee amount";
        }
        return new Row(number, name, category, role, basePrice, previousTeam, details, mistake);
    }

    private static String value(List<String> line, Integer column) {
        if (column == null || column >= line.size() || line.get(column).isBlank())
            return null;
        return line.get(column).trim();
    }

    private static Map<Integer, List<String>> readExcel(MultipartFile file) throws IOException {
        Map<Integer, List<String>> lines = new HashMap<>();
        DataFormatter formatter = new DataFormatter(Locale.ENGLISH);
        try (InputStream in = file.getInputStream(); Workbook workbook = new XSSFWorkbook(in)) {
            Sheet sheet = workbook.getSheetAt(0);
            sheet.forEach(row -> {
                // Formatted but empty rows can run to the bottom of the sheet.
                List<String> values = new ArrayList<>();
                for (int i = 0; i < Math.min(row.getLastCellNum(), 50); i++)
                    values.add(text(row.getCell(i), formatter));
                if (values.stream().anyMatch(value -> !value.isBlank()))
                    lines.put(row.getRowNum() + 1, values);
            });
        }
        return lines;
    }

    private static String text(Cell cell, DataFormatter formatter) {
        if (cell == null)
            return "";
        CellType type = cell.getCellType() == CellType.FORMULA ? cell.getCachedFormulaResultType()
                : cell.getCellType();
        // Read as a plain number, whatever currency or rounding the sheet displays.
        if (type == CellType.NUMERIC)
            return BigDecimal.valueOf(cell.getNumericCellValue()).stripTrailingZeros().toPlainString();
        return type == CellType.STRING ? cell.getStringCellValue() : formatter.formatCellValue(cell);
    }

    /** Handles quoted values, which may contain commas, line breaks and doubled quotes. */
    private static Map<Integer, List<String>> readCsv(String text) {
        Map<Integer, List<String>> lines = new HashMap<>();
        List<String> line = new ArrayList<>();
        StringBuilder value = new StringBuilder();
        boolean quoted = false;
        int number = 1;
        String csv = text.startsWith("\uFEFF") ? text.substring(1) : text;
        for (int i = 0; i < csv.length(); i++) {
            char c = csv.charAt(i);
            if (quoted) {
                if (c != '"')
                    value.append(c);
                else if (i + 1 < csv.length() && csv.charAt(i + 1) == '"')
                    value.append(csv.charAt(++i));
                else
                    quoted = false;
            } else if (c == '"') {
                quoted = true;
            } else if (c == ',') {
                line.add(value.toString());
                value.setLength(0);
            } else if (c == '\n') {
                line.add(value.toString());
                value.setLength(0);
                lines.put(number++, line);
                line = new ArrayList<>();
            } else if (c != '\r') {
                value.append(c);
            }
        }
        line.add(value.toString());
        lines.put(number, line);
        return lines;
    }
}
