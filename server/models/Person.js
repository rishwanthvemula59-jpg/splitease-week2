import mongoose from "mongoose";

const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      unique: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Person", personSchema);
