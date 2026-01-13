/**
 * Represents a single environment variable
 */
export interface EnvVariable {
    key: string;
    value: string;
    line: number;
}

/**
 * Result of a validation rule check
 */
export interface ValidationResult {
    type: 'pass' | 'fail' | 'warn';
    message: string;
    variable?: string;
}

/**
 * Type signature for validation rule functions
 */
export type RuleFunction = (env: ParsedEnv) => ValidationResult[];

/**
 * Parsed environment with variables and metadata
 */
export interface ParsedEnv {
    variables: Map<string, EnvVariable>;
    comments: string[];
    duplicates: string[];
}
