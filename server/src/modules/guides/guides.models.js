import mongoose from 'mongoose';

const approval = new mongoose.Schema({ guideId: { type: String, required: true, unique: true }, version: { type: String, required: true }, approvedBy: { type: mongoose.ObjectId, ref: 'User', required: true } }, { timestamps: true });
export const GuideApproval = mongoose.models.GuideApproval || mongoose.model('GuideApproval', approval);
