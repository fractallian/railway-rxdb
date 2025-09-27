import { RxSchema } from "rxdb";

export const userSchema = {
  version: 0,
  type: "object",
  primaryKey: "id",
  properties: {
    id: {
      type: "string",
      maxLength: 100,
    },
    name: {
      type: "string",
      maxLength: 100,
    },
    email: {
      type: "string",
      format: "email",
      maxLength: 100,
    },
    age: {
      type: "number",
      minimum: 0,
      maximum: 150,
    },
    createdAt: {
      type: "string",
      format: "date-time",
    },
    updatedAt: {
      type: "string",
      format: "date-time",
    },
  },
  required: ["id", "name", "email"],
  indexes: ["email", "createdAt"],
};

export default userSchema;
