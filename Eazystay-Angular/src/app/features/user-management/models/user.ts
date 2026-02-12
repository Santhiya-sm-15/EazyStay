export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  mobile_number: string;
  date_of_birth: Date;
  image: string;
  status: "login" | "logout";
}