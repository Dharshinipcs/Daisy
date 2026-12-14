import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { asyncHandler, conflict, unauthorized } from "../utils/httpError.js";
import * as v from "../utils/validate.js";

const COST = 12;
let dummyHash; // compared against when the email is unknown, so timing does not reveal which emails exist

export function authController(config) {
  const register = asyncHandler(async (req, res) => {
    const body = v.requireObject(req.body);
    const name = v.str(body.name, "Name", { max: 80 });
    const email = v.email(body.email);
    const password = v.password(body.password);
    const interest = v.str(body.interest, "Interest", { max: 100, optional: true });

    if (await User.exists({ email })) throw conflict("An account with this email already exists. Please log in.");

    const passwordHash = await bcrypt.hash(password, COST);
    let user;
    try {
      user = await User.create({ name, email, passwordHash, interest });
    } catch (err) {
      if (err?.code === 11000) throw conflict("An account with this email already exists. Please log in."); // race between two sign-ups
      throw err;
    }
    res.status(201).json({ user: user.toJSON() });
  });

  const login = asyncHandler(async (req, res) => {
    const body = v.requireObject(req.body);
    const email = v.email(body.email);
    const password = v.str(body.password, "Password", { max: 72, trim: false });

    const user = await User.findOne({ email }).select("+passwordHash");
    dummyHash ??= await bcrypt.hash("upskill-dummy-password", COST);
    const ok = await bcrypt.compare(password, user ? user.passwordHash : dummyHash);
    if (!user || !ok) throw unauthorized("Invalid email or password!");

    const token = signToken(user._id, {
  secret: config.jwtSecret,
  expiresIn: config.jwtExpiresIn,
});
    res.json({ token, user: user.toJSON() });
  });

  const me = asyncHandler(async (req, res) => {
    res.json({ user: req.user.toJSON() });
  });

  return { register, login, me };
}
