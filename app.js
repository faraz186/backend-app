import express from "express";
import mongoose from "mongoose";
import { userModel } from "./model/userModel.js";
import bcrypt from "bcryptjs";
import "dotenv/config";
import jwt from "jsonwebtoken";
import cors from "cors";

const app = express();

const PORT = process.env.PORT;

app.use(express.json());
app.use(cors());

const DB_URI = process.env.MONGODB_URI;

mongoose.connect(DB_URI);

mongoose.connection.on("connected", () => {
  console.log("mongodb connected successfully...");
});

mongoose.connection.on("error", (err) => {
  console.log(err);
});

// signup api

app.post("/api/v1/signup", async (req, res) => {
  try {
    const { firstName, lastName, age, email, password } = req.body;

    if (!firstName || !lastName || !age || !email || !password) {
      res.status(400).json({
        message: "requried fields are missing...",
        status: false,
      });
      return;
    }

    const emailExist = await userModel.findOne({ email });

    if (emailExist !== null) {
      res.json({
        message: "Email already exist",
        status: false,
      });

      return;
    }

    const encrptPassword = await bcrypt.hash(password, 10);

    let userObj = {
      firstName,
      lastName,
      age,
      email,
      password: encrptPassword,
    };

    const createUser = await userModel.create(userObj);

    res.status(201).json({
      message: "user create successfully..",
      status: true,
      createUser,
    });
  } catch (error) {
    res.status(500).json({
      message: error,
      status: false,
    });
  }
});

// login api

app.post("/api/v1/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        message: "requried fields are missing...",
        status: false,
      });
      return;
    }

    const emailExist = await userModel.findOne({ email });

    if (!emailExist) {
      res.status(404).json({
        message: "invalid email and password",
        status: false,
      });

      return;
    }

    const matchPassword = await bcrypt.compare(password, emailExist.password);

    if (!matchPassword) {
      res.status(404).json({
        message: "invalid email and password",
        status: false,
      });
      return;
    }

    let obj = {
      email,
      password,
    };

    var token = await jwt.sign(
      obj,

      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" },
    );

    res.status(200).json({
      message: "login successfully.",
      status: true,
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: error,
      status: false,
    });
  }
});

app.listen(PORT, () => {
  console.log("server is running");
});
