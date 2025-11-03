import jwt from "jsonwebtoken"
import User from "../models/user.js"

const checkSeller = async(req, res, next)=>{
  const token = req.cookies?.jwt;
  if(!token){
    return res.status(401).send({error: "You are not authorized!!"});
  }
  try {
    const {_id} = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(_id);
    if(!user){
      return res.status(404).send({error: "User not found!!"});
    }

    // Check if user is a seller
    if(!user.isSeller){
      return res.status(403).send({error: "Access denied. Seller account required."});
    }

    // Check if account is scheduled for deletion
    if (user.deletionScheduled && user.deletionDate) {
      if (new Date() >= user.deletionDate) {
        await User.findByIdAndDelete(user._id);
        return res.status(401).send({error: "Your account has been deleted. Please contact support if you need assistance."});
      }
    }
    
    req.seller = {
      _id: user._id,
      name: user.name,
      email: user.email,
      isSeller: user.isSeller
    }
  } catch (error) {
    return res.status(401).send({ error: "Invalid token!" });
  }
  next();
}

export default checkSeller;

