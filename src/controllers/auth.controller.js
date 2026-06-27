import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { generatePatientId } from '../utils/generateId.js';
import { sendEmail } from "../utils/sendEmail.js";

const generateAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '15m' });

const generateRefreshToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, gender, dateOfBirth, address } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return sendError(res, 'Email already registered.', 409);

    const user = await User.create({
      fullName, email, password, phone, gender, dateOfBirth, address,
      role: 'patient',
      status: 'pending',
      isApprovedByAdmin: false,
    });

    const patientId = await generatePatientId();
    await Patient.create({ userId: user._id, patientId });

    sendSuccess(res, { userId: user._id, patientId }, 'Registration successful. Awaiting admin approval.', 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) return sendError(res, 'Invalid email or password.', 401);

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return sendError(res, 'Invalid email or password.', 401);

    if (user.status === 'pending') return sendError(res, 'Account pending admin approval.', 403);
    if (user.status === 'suspended') return sendError(res, 'Account has been suspended.', 403);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save({ validateModifiedOnly: true });

    const doctorProfile = user.role === 'doctor'
      ? await Doctor.findOne({ userId: user._id })
      : null;

    sendSuccess(res, {
      accessToken,
      refreshToken,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        doctorId: doctorProfile?._id || null
      }
    }, 'Login successful.');
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return sendError(res, 'Refresh token is required.', 400);

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== token) return sendError(res, 'Invalid refresh token.', 401);

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    user.refreshToken = newRefreshToken;
    await user.save({ validateModifiedOnly: true });

    sendSuccess(res, { accessToken, refreshToken: newRefreshToken }, 'Token refreshed.');
  } catch (error) {
    return sendError(res, 'Invalid or expired refresh token.', 401);
  }
};

export const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    sendSuccess(res, null, 'Logged out successfully.');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let profile = { ...user.toObject() };

    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: user._id }).populate('department');
      if (doctor) profile.doctorProfile = doctor;
    } else if (user.role === 'patient') {
      const patient = await Patient.findOne({ userId: user._id });
      if (patient) profile.patientProfile = patient;
    }

    sendSuccess(res, profile, 'Profile retrieved.');
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const { fullName, phone, address, profilePhoto } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName, phone, address, profilePhoto },
      { new: true, runValidators: true }
    );
    sendSuccess(res, user, 'Profile updated.');
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch2 = await user.comparePassword(currentPassword);
    if (!isMatch2) return sendError(res, 'Current password is incorrect.', 400);

    user.password = newPassword;
    await user.save();
    console.log("User from DB:", user);
    console.log("Entered currentPassword:", currentPassword);
    console.log("Stored hashed password:", user.password);

    const isMatch = await user.comparePassword(currentPassword);
    console.log("Password match:", isMatch2);
    sendSuccess(res, null, 'Password changed successfully.');
  } catch (error) {
    next(error);
  }
};



export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return sendError(res, "User not found.", 404);
    }

    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpires =
      Date.now() + 10 * 60 * 1000;

    await user.save();

    await sendEmail({
      to: email,
      subject: "Password Reset OTP",
      html: `
        <h2>Password Reset Request</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This code expires in 10 minutes.</p>
      `,
    });

    sendSuccess(
      res,
      null,
      "OTP sent successfully."
    );
  } catch (error) {
    next(error);
  }
};



export const verifyOTP = async (
  req,
  res,
  next
) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return sendError(res, "User not found.", 404);
    }

    if (
      user.resetPasswordOTP !== otp
    ) {
      return sendError(
        res,
        "Invalid OTP.",
        400
      );
    }

    if (
      user.resetPasswordOTPExpires <
      Date.now()
    ) {
      return sendError(
        res,
        "OTP expired.",
        400
      );
    }

    sendSuccess(
      res,
      null,
      "OTP verified."
    );
  } catch (error) {
    next(error);
  }
};


export const resetPassword = async (
  req,
  res,
  next
) => {
  try {
    const {
      email,
      otp,
      newPassword,
    } = req.body;

    const user = await User.findOne({
      email,
    }).select("+password");

    if (!user) {
      return sendError(
        res,
        "User not found.",
        404
      );
    }

    if (
      user.resetPasswordOTP !== otp
    ) {
      return sendError(
        res,
        "Invalid OTP.",
        400
      );
    }

    if (
      user.resetPasswordOTPExpires <
      Date.now()
    ) {
      return sendError(
        res,
        "OTP expired.",
        400
      );
    }

    user.password = newPassword;

    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpires = null;

    await user.save();

    sendSuccess(
      res,
      null,
      "Password reset successfully."
    );
  } catch (error) {
    next(error);
  }
};