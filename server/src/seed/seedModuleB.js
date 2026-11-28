require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Building = require("../models/Building");
const Room = require("../models/Room");
const Contract = require("../models/Contract");
const Invoice = require("../models/Invoice");
const Maintenance = require("../models/Maintenance");

const seedModuleB = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Không được seed trên production");
    }

    await connectDB();

    const allowedDatabases = [
      "boarding_house",
      "boarding_house_dev_b",
      "boarding_house_dev_c",
      "boarding_house_rental_test",
    ];

    if (!allowedDatabases.includes(mongoose.connection.name)) {
      throw new Error("Database không được phép seed");
    }

    const ensureUser = async ({ fullName, email, password, role, phone }) => {
      let user = await User.findOne({ email });
      if (!user) {
        const hashedPassword = await bcrypt.hash(password, 12);
        user = await User.create({
          fullName,
          email,
          password: hashedPassword,
          role,
          phone,
          isActive: true,
        });
      }
      return user;
    };

    const owner1 = await ensureUser({
      fullName: "Chủ trọ Test",
      email: "owner@example.com",
      password: "OwnerTest@2026",
      role: "owner",
      phone: "0901000001",
    });

    const owner2 = await ensureUser({
      fullName: "Chủ trọ Thứ Hai",
      email: "owner2@example.com",
      password: "Owner2Test@2026",
      role: "owner",
      phone: "0901000002",
    });

    const tenant1 = await ensureUser({
      fullName: "Người thuê Test",
      email: "tenant@example.com",
      password: "TenantTest@2026",
      role: "tenant",
      phone: "0902000001",
    });

    const upsertBuilding = async (ownerId, payload) =>
      Building.findOneAndUpdate(
        { ownerId, name: payload.name },
        { $set: { ...payload, ownerId } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

    const b1 = await upsertBuilding(owner1._id, {
      name: "Dãy trọ A1 - Trần Phú",
      address: "Số 10 Trần Phú, Hà Đông, Hà Nội",
      description: "Gần Học viện Công nghệ Bưu chính Viễn thông, có chỗ để xe rộng",
      electricityPrice: 3800,
      waterPrice: 25000,
      isActive: true,
    });

    const b2 = await upsertBuilding(owner1._id, {
      name: "Dãy trọ B2 - Nguyễn Trãi",
      address: "Ngõ 55 Nguyễn Trãi, Thanh Xuân, Hà Nội",
      description: "Khu trọ khép kín, camera an ninh 24/7",
      electricityPrice: 4000,
      waterPrice: 25000,
      isActive: true,
    });

    const bOwner2 = await upsertBuilding(owner2._id, {
      name: "Dãy trọ Độc Lập - Cầu Giấy",
      address: "Số 28 Xuân Thủy, Cầu Giấy, Hà Nội",
      description: "Dữ liệu thuộc chủ trọ thứ hai để kiểm tra cô lập quyền",
      electricityPrice: 3500,
      waterPrice: 20000,
      isActive: true,
    });

    const upsertRoom = async (buildingId, payload) =>
      Room.findOneAndUpdate(
        { buildingId, roomNumber: payload.roomNumber },
        { $set: { ...payload, buildingId } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

    const r101 = await upsertRoom(b1._id, {
      roomNumber: "P101",
      floor: 1,
      area: 24,
      price: 3500000,
      maxOccupants: 2,
      status: "occupied",
      description: "Phòng tầng 1 có điều hòa, nóng lạnh, ban công thoáng",
    });

    await upsertRoom(b1._id, {
      roomNumber: "P102",
      floor: 1,
      area: 22,
      price: 3200000,
      maxOccupants: 2,
      status: "available",
      description: "Phòng mới sơn sửa, đầy đủ nội thất cơ bản",
    });

    await upsertRoom(b1._id, {
      roomNumber: "P201",
      floor: 2,
      area: 26,
      price: 3800000,
      maxOccupants: 3,
      status: "maintenance",
      description: "Đang bảo trì hệ thống điều hòa",
    });

    await upsertRoom(b2._id, {
      roomNumber: "B101",
      floor: 1,
      area: 20,
      price: 2900000,
      maxOccupants: 2,
      status: "available",
      description: "Gần bến xe buýt, giờ giấc tự do",
    });

    await upsertRoom(bOwner2._id, {
      roomNumber: "C101",
      floor: 1,
      area: 25,
      price: 4000000,
      maxOccupants: 2,
      status: "available",
      description: "Phòng riêng của chủ trọ 2",
    });

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const endDate = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);

    let contract1 = await Contract.findOne({
      roomId: r101._id,
      tenantId: tenant1._id,
      status: "active",
    });

    if (!contract1) {
      contract1 = await Contract.create({
        roomId: r101._id,
        tenantId: tenant1._id,
        ownerId: owner1._id,
        startDate,
        endDate,
        monthlyRent: 3500000,
        deposit: 3500000,
        status: "active",
        note: "Hợp đồng mẫu phục vụ kiểm thử Dashboard & Thống kê",
      });
    }

    const year = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const prevMonth1 = currentMonth > 1 ? currentMonth - 1 : 1;
    const prevMonth2 = currentMonth > 2 ? currentMonth - 2 : 1;

    const sampleInvoices = [
      {
        month: prevMonth2,
        year,
        roomFee: 3500000,
        electricityFee: 304000,
        waterFee: 100000,
        otherFee: 100000,
        totalAmount: 4004000,
        dueDate: new Date(year, prevMonth2 - 1, 10),
        paidAt: new Date(year, prevMonth2 - 1, 8),
        status: "paid",
        note: "Đã thanh toán chuyển khoản",
      },
      {
        month: prevMonth1,
        year,
        roomFee: 3500000,
        electricityFee: 342000,
        waterFee: 125000,
        otherFee: 100000,
        totalAmount: 4067000,
        dueDate: new Date(year, prevMonth1 - 1, 10),
        paidAt: null,
        status: "overdue",
        note: "Quá hạn thanh toán kỳ trước",
      },
      {
        month: currentMonth,
        year,
        roomFee: 3500000,
        electricityFee: 285000,
        waterFee: 100000,
        otherFee: 100000,
        totalAmount: 3985000,
        dueDate: new Date(year, currentMonth - 1, 15),
        paidAt: null,
        status: "unpaid",
        note: "Hóa đơn kỳ hiện tại",
      },
    ];

    for (const inv of sampleInvoices) {
      await Invoice.findOneAndUpdate(
        { contractId: contract1._id, month: inv.month, year: inv.year },
        {
          $set: {
            ...inv,
            contractId: contract1._id,
            roomId: r101._id,
            tenantId: tenant1._id,
          },
        },
        { upsert: true, new: true }
      );
    }

    const existingMaint = await Maintenance.findOne({
      roomId: r101._id,
      tenantId: tenant1._id,
      title: "Kiểm tra vòi nước bồn rửa",
    });

    if (!existingMaint) {
      await Maintenance.create({
        roomId: r101._id,
        tenantId: tenant1._id,
        title: "Kiểm tra vòi nước bồn rửa",
        description: "Vòi nước bị rỉ nhẹ khi khóa chặt",
        priority: "medium",
        status: "pending",
      });
    }

    console.log("SEED MODULE B SUCCESS");
    console.log("Owner 1: owner@example.com / OwnerTest@2026");
    console.log("Owner 2: owner2@example.com / Owner2Test@2026");
  } catch (error) {
    console.error("SEED MODULE B FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedModuleB();