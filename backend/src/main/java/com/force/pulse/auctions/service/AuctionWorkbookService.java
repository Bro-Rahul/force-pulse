package com.force.pulse.auctions.service;

import java.util.stream.Stream;
import com.force.pulse.auctions.model.PlayerField;
import com.force.pulse.auctions.model.AuctionPlayer;
import com.force.pulse.auctions.model.AuctionTeam;
import com.force.pulse.auctions.model.PlayerStatus;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Excel files: the results, and the template for adding players. */
@Service
@RequiredArgsConstructor
public class AuctionWorkbookService {

    private final AuctionAccess access;

    @Transactional(readOnly = true)
    public byte[] results(Long auctionId, Long userId) {
        AuctionBoard board = access.board(access.owned(auctionId, userId));
        List<AuctionPlayer> sold = withStatus(board, PlayerStatus.SOLD);
        Comparator<AuctionPlayer> dearestFirst = Comparator.comparing(AuctionPlayer::getSoldPrice).reversed();
        return write(workbook -> {
            addSheet(workbook, "Teams summary",
                    List.of("Team", "Code", "Total purse", "Amount spent", "Remaining purse", "Players bought"),
                    board.teams().stream().map(team -> List.<Object>of(team.getName(), team.getShortCode(),
                            board.auction().getPurse(), board.spent(team), board.remaining(team),
                            board.squadSize(team))).toList());

            List<AuctionPlayer> top = sold.stream().sorted(dearestFirst).limit(5).toList();
            addSheet(workbook, "Top 5 bids", List.of("Rank", "Player", "Category", "Winning team", "Sold price"),
                    top.stream().map(player -> List.<Object>of(top.indexOf(player) + 1, player.getName(),
                            category(player), player.getTeam().getName(), player.getSoldPrice())).toList());

            addSheet(workbook, "Sold by team", List.of("Team", "Player", "Category", "Role", "Sold price"),
                    board.teams().stream().flatMap(team -> sold.stream().filter(player -> isIn(player, team))
                            .sorted(dearestFirst).map(player -> List.<Object>of(team.getName(), player.getName(),
                                    category(player), role(player), player.getSoldPrice()))).toList());

            addSheet(workbook, "Unsold players", List.of("Player", "Category", "Role", "Base price"),
                    withStatus(board, PlayerStatus.UNSOLD).stream().map(player -> List.<Object>of(player.getName(),
                            category(player), role(player), player.getBasePrice())).toList());

            List<PlayerField> fields = board.auction().getPlayerFields();
            addSheet(workbook, "All players",
                    withFields(List.of("Player", "Category", "Role", "Base price", "Status", "Team", "Sold price",
                            "Right to Match", "Previous team"), fields, PlayerField::label),
                    board.players().stream().map(player -> withFields(List.<Object>of(player.getName(),
                            category(player), role(player), player.getBasePrice(), label(player.getStatus()),
                            player.getTeam() == null ? "" : player.getTeam().getName(),
                            player.getSoldPrice() == null ? "" : player.getSoldPrice(),
                            player.isSoldByRtm() ? "Yes" : "",
                            player.getPreviousTeam() == null ? "" : player.getPreviousTeam().getName()), fields,
                            field -> player.getDetails().getOrDefault(field.key(), ""))).toList());
        });
    }

    /** With a column for each of the auction's player fields. */
    @Transactional(readOnly = true)
    public byte[] playerTemplate(Long auctionId, Long userId) {
        List<PlayerField> fields = access.owned(auctionId, userId).getPlayerFields();
        return write(workbook -> addSheet(workbook, "Players",
                withFields(PlayerFile.COLUMNS, fields, PlayerField::label),
                List.of(withFields(List.<Object>of("Example Player", "Icon", "All-rounder", 100000, ""), fields,
                        field -> ""))));
    }

    /** The columns, then one for each field. */
    private static <T> List<T> withFields(List<T> columns, List<PlayerField> fields,
            java.util.function.Function<PlayerField, T> value) {
        return Stream.concat(columns.stream(), fields.stream().map(value)).toList();
    }

    private static boolean isIn(AuctionPlayer player, AuctionTeam team) {
        return player.getTeam().getId().equals(team.getId());
    }

    private static List<AuctionPlayer> withStatus(AuctionBoard board, PlayerStatus status) {
        return board.players().stream().filter(player -> player.getStatus() == status).toList();
    }

    private static String category(AuctionPlayer player) {
        return player.getCategory() == null ? "" : player.getCategory().getName();
    }

    private static String role(AuctionPlayer player) {
        return player.getRole() == null ? "" : player.getRole();
    }

    private static String label(PlayerStatus status) {
        return switch (status) {
            case PENDING -> "Not auctioned";
            case SOLD -> "Sold";
            case UNSOLD -> "Unsold";
        };
    }

    private static byte[] write(java.util.function.Consumer<Workbook> fill) {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            fill.accept(workbook);
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static void addSheet(Workbook workbook, String name, List<String> header, List<List<Object>> rows) {
        Sheet sheet = workbook.createSheet(name);
        sheet.createFreezePane(0, 1);
        CellStyle bold = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        bold.setFont(font);
        CellStyle number = workbook.createCellStyle();
        number.setDataFormat(workbook.createDataFormat().getFormat("#,##0"));

        Row first = sheet.createRow(0);
        for (int i = 0; i < header.size(); i++) {
            Cell cell = first.createCell(i);
            cell.setCellValue(header.get(i));
            cell.setCellStyle(bold);
            // Fixed widths: measuring the text needs fonts that servers may not have.
            sheet.setColumnWidth(i, 22 * 256);
        }
        for (int i = 0; i < rows.size(); i++) {
            Row row = sheet.createRow(i + 1);
            for (int j = 0; j < header.size(); j++) {
                Cell cell = row.createCell(j);
                if (rows.get(i).get(j) instanceof Number value) {
                    cell.setCellValue(value.doubleValue());
                    cell.setCellStyle(number);
                } else {
                    cell.setCellValue(rows.get(i).get(j).toString());
                }
            }
        }
    }
}
