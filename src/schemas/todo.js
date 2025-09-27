import { RxSchema } from "rxdb";

export const todoSchema = {
  version: 0,
  type: "object",
  primaryKey: "id",
  properties: {
    id: {
      type: "string",
      maxLength: 100,
    },
    title: {
      type: "string",
      maxLength: 200,
    },
    description: {
      type: "string",
      maxLength: 1000,
    },
    completed: {
      type: "boolean",
      default: false,
    },
    priority: {
      type: "string",
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    userId: {
      type: "string",
      maxLength: 100,
    },
    dueDate: {
      type: "string",
      format: "date-time",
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
  required: ["id", "title", "userId"],
  indexes: ["userId", "completed", "priority", "createdAt"],
};

export default todoSchema;
