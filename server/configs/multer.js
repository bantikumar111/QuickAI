import multer from "multer";

const storage = multer.diskStorage({});

export const upload = multer({storage})

///it will store the img for remove background