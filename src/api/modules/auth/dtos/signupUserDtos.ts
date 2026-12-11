export interface SignUpUserRequestDto {
  readonly username: string;
  readonly password: string;
  readonly firstname?: string;
  readonly lastname?: string;
}
