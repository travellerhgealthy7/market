import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import UserModel from '../models/user.model.js';

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token missing' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await UserModel.findById(payload.id).lean();

    if (!user) {
      return res.status(401).json({ message: 'Invalid token: user not found' });
    }

    req.user = {
      id: user._id.toString(),
      mobile: user.mobile,
      userType: user.userType,
      isProfileComplete: user.isProfileComplete,
    };

    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export default authenticate;
