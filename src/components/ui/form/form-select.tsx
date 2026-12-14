'use client';

import {
    Controller,
    type Control,
    type FieldPath,
    type FieldValues,
} from 'react-hook-form';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Option = { label: string; value: string };

type FormSelectProps<T extends FieldValues> = {
    control: Control<T>;
    name: FieldPath<T>;
    options: readonly Option[] | readonly string[];
    placeholder?: string;
    id?: string;
    disabled?: boolean;
    onValueChange?: (value: string) => void;
};

function normalize(
    options: readonly Option[] | readonly string[],
): Option[] {
    return options.map((o) =>
        typeof o === 'string' ? { label: o, value: o } : o,
    );
}

export function FormSelect<T extends FieldValues>({
    control,
    name,
    options,
    placeholder = 'Select…',
    id,
    disabled,
    onValueChange,
}: FormSelectProps<T>) {
    const items = normalize(options);

    return (
        <Controller
            control={control}
            name={name}
            render={({ field }) => (
                <Select
                    value={field.value || undefined}
                    onValueChange={(value) => {
                        field.onChange(value);
                        onValueChange?.(value);
                    }}
                    disabled={disabled}
                >
                    <SelectTrigger id={id}>
                        <SelectValue placeholder={placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                        {items.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        />
    );
}
