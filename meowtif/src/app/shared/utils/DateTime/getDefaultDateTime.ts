const pad2 = (n: number) => String(n).padStart(2, "0");

const getDefaultDateTime = (offsetMinutes = 0): string => {
  const date = new Date(Date.now() + offsetMinutes * 60_000);
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export default getDefaultDateTime;
