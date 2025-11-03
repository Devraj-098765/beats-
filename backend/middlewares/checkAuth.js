import jwt from "jsonwebtoken"
import User from "../models/user.js"

const checkAuth = async(req, res, next)=>{
  const token = req.cookies?.jwt;
  if(!token){
    return res.status(401).send({error: "You are not an authorised user!!"});
  }
  try {
    const secret = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
    const {_id} = jwt.verify(token, secret);
    const user = await User.findById(_id);
    if(!user){
      return res.status(404).send({error: "User not found!!"});
    }

    // Check if account is scheduled for deletion
    if (user.deletionScheduled && user.deletionDate) {
      if (new Date() >= user.deletionDate) {
        // Deletion date has passed - delete the account
        await User.findByIdAndDelete(user._id);
        return res.status(401).send({error: "Your account has been deleted. Please contact support if you need assistance."});
      }
    }
    
    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin
    }
  } catch (error) {
    return res.status(401).send({ error: "Invalid token!" });
  }
  next();
}

export default checkAuth;