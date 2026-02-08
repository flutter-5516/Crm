import express from "express";
import { createCustomer, deleteCustomer, getCustomer, getSingleCustomer, searchCustomer, updateCustomer } from "../controllers/customerController.js";
import {isAuth} from "../MiddleWares/isAuth.js";


const router = express.Router();
router.post("/create",isAuth,createCustomer);
// all customers
router.get("/",isAuth,getCustomer);
router.get("/search", isAuth, searchCustomer);

router.get("/:id",isAuth,getSingleCustomer);
router.put("/:id",isAuth,updateCustomer);
router.delete("/:id",isAuth,deleteCustomer);

export default router;