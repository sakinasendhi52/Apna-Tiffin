import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        "image/png",
        "image/jpeg",
        "application/pdf",
    ];

    if(allowedMimeTypes.includes(file.mimetype)){
        cb(null, true);
    }else{
        cb(
            new Error("Only JPG, PNG and PDF files are allowed."),
            false
        );
    }
};

const upload = multer({
    storage, 
    fileFilter, 
    limits: { fileSize: 5*1024*1024 },
});

export default upload;