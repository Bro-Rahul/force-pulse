"use client"
import { ArrowRight } from 'lucide-react'
import { Button } from '@/common/components/ui/button'
import { GENDER_OPTIONS } from '@/features/onboarding/constants/onboarding'
import { SelectField, TextField } from '@/common/components/form/FormField'
import { StepPanelFooter } from '@/features/onboarding/components/StepPanel'
import { Controller, useForm } from "react-hook-form"
import { personalInfoValidator, PersonalInfoValidatorType, } from '@/features/onboarding/validators/onboardingValidators'
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from 'react'
import { toIsoDate } from '@/common/services/date.service'
import useOnBoarding from '@/features/onboarding/hooks/useOnBoarding'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { ROUTES } from '@/common/constants/routes'


interface PersonalDetailFormProps {
    username: string,
}

const PersonalDetailForm = ({ username }: PersonalDetailFormProps) => {
    const setPersonalDetails = useOnBoarding((state) => state.setPersonalDetails);
    const router = useRouter()
    const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm<PersonalInfoValidatorType>({
        resolver: zodResolver(personalInfoValidator),
        // defaultValues is read once on mount. `values` is re-checked after every render and,
        // because `new Date()` differs each time, it reset the form on every render (infinite loop).

        defaultValues: {
            username: username,
            dateOfBirth: new Date(),
            gender: ""
        },
    });

    useEffect(() => {
        const setValues = () => {
            const { personalDetails } = useOnBoarding.getState();

            reset({
                ...personalDetails,
                username: personalDetails.username || username
            })

        }
        if (useOnBoarding.persist.hasHydrated()) {
            setValues();
            return;
        }
        return useOnBoarding.persist.onFinishHydration(setValues);
    }, [reset, username]);

    // Only runs when the schema passes; invalid fields get their messages instead.
    const onSubmit = (data: PersonalInfoValidatorType) => {
        setPersonalDetails(data);
        toast.success("Personal details saved", {
            duration: 5000
        })
        router.push(ROUTES.onboarding.locationContact)
    }

    return (
        <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-gutter-lg">
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
                <Controller
                    control={control}
                    name='username'
                    render={({ field, fieldState: { error } }) =>
                        <TextField
                            label="Full Name / Username"
                            {...field}
                            required
                            placeholder="Enter your player name"
                            autoComplete="name"
                            error={error?.message}
                        />}
                />
                <Controller
                    control={control}
                    name="dateOfBirth"
                    render={({ field: { value, onChange, ...field }, fieldState: { error } }) => (
                        <TextField
                            {...field}
                            label="Date of Birth"
                            type="date"
                            value={
                                value instanceof Date && !isNaN(value.getTime())
                                    ? toIsoDate(value)
                                    : ""
                            }
                            onChange={(e) => {
                                const date = e.target.value;
                                onChange(date ? new Date(`${date}T00:00:00`) : undefined);
                            }}
                            required
                            hint="Guardian Contact Number is required for age below 18"
                            mono
                            autoComplete="bday"
                            error={error?.message}
                        />
                    )}
                />
                <Controller
                    control={control}
                    name='gender'
                    render={({ field, fieldState: { error } }) =>
                        <SelectField
                            label="Gender"
                            {...field}
                            required
                            placeholder="Select gender"
                            options={GENDER_OPTIONS}
                            error={error?.message}
                        />
                    }
                />
            </div>

            <StepPanelFooter>
                <span className="text-label-sm text-on-surface-variant">Step 1 of 3</span>
                <Button type="submit" disabled={isSubmitting} className="px-gutter-lg">
                    Continue to location
                    <ArrowRight data-icon="inline-end" aria-hidden />
                </Button>
            </StepPanelFooter>
        </form>)
}

export default PersonalDetailForm
