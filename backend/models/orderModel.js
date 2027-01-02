import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: {type:String,required:true,index:true},
    items: { type: Array, required:true},
    amount: { type: Number, required: true},
    address:{type:Object,required:true},
    status: {type:String,default:"Food Processing"},
    date: {type:Date,default:Date.now},
    payment:{type:Boolean,default:false},
    // server-computed pricing + payment state (back-compatible defaults)
    subtotal:{type:Number,default:0},
    deliveryFee:{type:Number,default:59},
    discountAmount:{type:Number,default:0},
    couponCode:{type:String,default:""},
    couponCounted:{type:Boolean,default:false},
    paymentStatus:{type:String,enum:["pending","paid","failed"],default:"pending"},
    // no default: sparse unique indexes must skip unset values
    razorpayOrderId:{type:String},
    razorpayPaymentId:{type:String,default:""},
    idempotencyKey:{type:String},
})

orderSchema.index({ userId: 1, date: -1 });
orderSchema.index({ status: 1, date: -1 });
orderSchema.index({ razorpayOrderId: 1 }, { unique: true, sparse: true });
orderSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

const orderModel = mongoose.models.order || mongoose.model("order", orderSchema);
export default orderModel;
