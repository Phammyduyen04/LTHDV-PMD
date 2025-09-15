// middleware/validateDrug.js
module.exports = function validateDrug(req, res, next) {
  const isCreate = req.method === "POST";
  const b = req.body || {};
  const errors = [];

  // Helper: chỉ validate nếu tạo mới hoặc trường có gửi lên khi edit
  const shouldCheck = (field) => isCreate || Object.prototype.hasOwnProperty.call(b, field);

  // a) Name > 5 ký tự
  if (shouldCheck("name")) {
    const name = (b.name || "").trim();
    if (!name || name.length <= 5) {
      errors.push("Name must be longer than 5 characters.");
    }
  }

  // b) Dosage: "XX-morning,XX-afternoon,XX-night" (XX là 2 chữ số, cho phép 00–99)
  // Ví dụ hợp lệ: "10-morning,03-afternoon,00-night"
  if (shouldCheck("dosage")) {
    const dosage = (b.dosage || "").trim();
    const dosagePattern = /^\d{2}-morning,\d{2}-afternoon,\d{2}-night$/;
    if (!dosagePattern.test(dosage)) {
      errors.push(
        "Dosage must follow the format: XX-morning,XX-afternoon,XX-night (X is digit)."
      );
    }
  }

  // c) Tablets per Card > 1000 (giữ nguyên rule của bạn)
  if (shouldCheck("card")) {
    const card = Number(b.card);
    if (!Number.isFinite(card) || card <= 1000) {
      errors.push("Card must be a number greater than 1000.");
    }
  }

  // d) Tablets per Pack > 0 (nếu bạn có rule này)
  if (shouldCheck("pack")) {
    const pack = Number(b.pack);
    if (!Number.isFinite(pack) || pack <= 0) {
      errors.push("Pack must be a number greater than 0.");
    }
  }

  // e) Taken per day > 0 (nếu có trường này)
  if (shouldCheck("perDay")) {
    const perDay = Number(b.perDay);
    if (!Number.isFinite(perDay) || perDay <= 0) {
      errors.push("Taken per day must be a number greater than 0.");
    }
  }

  if (errors.length) {
    return res.status(400).send({
      message: errors[0],   // thông điệp chính (để front-end alert)
      errors,               // danh sách chi tiết (nếu cần hiển thị nhiều lỗi)
    });
  }

  next();
};
