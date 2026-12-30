import { ApiError } from "../ApiError";

const getErrorMessage = (err: unknown): string => {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;

  return "Что-то пошло не так";
};

export default getErrorMessage;
