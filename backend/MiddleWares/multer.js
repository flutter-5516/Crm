import multer from "multer";
// for uploading of profile pic
const storage = multer.memoryStorage();

const uploadFile = multer({ storage }).single("file");

export default uploadFile;
