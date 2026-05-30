import dotenv from "dotenv";

dotenv.config();

if (!process.env.MONGODB_URI) {
  throw new Error("Missing MONGODB_URI inside your .env configuration file!");
}


export const env = {
  port: Number(process.env.PORT || 3000),
  mongodbUri: process.env.MONGODB_URI ,
  jwtSecret: process.env.JWT_SECRET ,
  qrTokenSecret: process.env.QR_TOKEN_SECRET ,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "2",
  qrTokenExpiresInMinutes: Number(process.env.QR_TOKEN_EXPIRES_IN_MINUTES || 1440),
  clientOrigin: process.env.CLIENT_ORIGIN || "*"
};



