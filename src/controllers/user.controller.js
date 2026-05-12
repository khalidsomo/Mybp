import e from 'express';
import { createUser, findUserByEmail } from '../services/user.service.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { generateToken } from '../utils/token.js';

export const register = async (req, res) => {
	const { name, email, password } = req.body;

	const normalizedEmail = email.toLowerCase();

	const existingUser = await findUserByEmail(normalizedEmail);
	if (existingUser) {
		return res.status(400).json({ message: 'User already exists' });
	}

	const hashed = await hashPassword(password);

	const user = await createUser({
		name: name.toLowerCase(),
		email: email.toLowerCase(),
		password: hashed,
	});

	const token = generateToken(user._id);

	const { password: pwd, ...userData } = user._doc;

	res.status(201).json({ user: userData, token });
};

export const login = async (req, res) => {
	const { email, password } = req.body;

	const user = await findUserByEmail(email);
	if (!user) {
		return res.status(400).json({ message: 'Invalid credentials' });
	}

	const isMatch = await comparePassword(password, user.password);
	if (!isMatch) {
		return res.status(400).json({ message: 'Invalid credentials' });
	}

	const token = generateToken(user._id);

	res.json({ user, token });
};
