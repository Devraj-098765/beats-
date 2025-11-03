import jwt from "jsonwebtoken";

const createToken = (res, _id)=>{
  const secret = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
  const token = jwt.sign({_id}, secret);
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("jwt", token, {
    httpOnly: true,
    // In production (HTTPS), enable Secure and SameSite=None for cross-site requests
    // In development (localhost over HTTP), Secure must be false and SameSite should be 'lax'
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
}


export default createToken;