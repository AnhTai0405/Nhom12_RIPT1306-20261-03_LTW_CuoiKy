require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Building = require("../models/Building");
const Room = require("../models/Room");
const Contract = require("../models/Contract");
const MeterReading = require("../models/MeterReading");
const Invoice = require("../models/Invoice");
const Maintenance = require("../models/Maintenance");
const Contact = require("../models/Contact");

const DATABASE_NAME = "boarding_house_demo";

const models = [
  User,
  Building,
  Room,
  Contract,
  MeterReading,
  Invoice,
  Maintenance,
  Contact,
];

const now = new Date();

const monthDate = (offset, day = 1) =>
  new Date(
    now.getFullYear(),
    now.getMonth() + offset,
    day
  );

const addDays = (date, days) =>
  new Date(date.getTime() + days * 86400000);

const seedDemo = async () => {
  let session;

  try {
    if (process.env.NODE_ENV !== "development") {
      throw new Error("Chi duoc seed trong moi truong development");
    }

    if (!process.env.MONGODB_URI) {
      throw new Error("Thieu MONGODB_URI");
    }

    if (
      new URL(process.env.MONGODB_URI).pathname !==
      `/${DATABASE_NAME}`
    ) {
      throw new Error("Sai database demo");
    }

    const ownerPassword = process.env.DEMO_OWNER_PASSWORD;
    const tenantPassword = process.env.DEMO_TENANT_PASSWORD;

    if (
      !ownerPassword ||
      !tenantPassword ||
      ownerPassword.length < 12 ||
      tenantPassword.length < 12 ||
      ownerPassword === tenantPassword
    ) {
      throw new Error("Mat khau demo khong hop le");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    if (mongoose.connection.name !== DATABASE_NAME) {
      throw new Error("Database khong duoc phep seed");
    }

    await Promise.all(models.map((model) => model.init()));

    for (const model of models) {
      const count = await model.countDocuments();

      if (count > 0) {
        throw new Error(
          `${model.modelName} da co du lieu. Dung seed de tranh ghi de.`
        );
      }
    }

    const ownerHash = await bcrypt.hash(ownerPassword, 12);
    const tenantHash = await bcrypt.hash(tenantPassword, 12);

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      const owners = await User.create(
        [
          {
            fullName: "Nguyễn Minh Đức",
            email: "demo.owner1@example.com",
            password: ownerHash,
            phone: "0901000001",
            role: "owner",
          },
          {
            fullName: "Trần Hoàng Nam",
            email: "demo.owner2@example.com",
            password: ownerHash,
            phone: "0901000002",
            role: "owner",
          },
        ],
        { session, ordered: true }
      );

      const tenantNames = [
        "Nguyễn Minh Anh",
        "Trần Gia Huy",
        "Lê Thu Hà",
        "Phạm Quang Minh",
        "Hoàng Bảo Ngọc",
        "Đỗ Thành Công",
      ];

      const tenants = await User.create(
        tenantNames.map((fullName, index) => ({
          fullName,
          email: `demo.tenant${index + 1}@example.com`,
          password: tenantHash,
          phone: `090200000${index + 1}`,
          role: "tenant",
        })),
        { session, ordered: true }
      );

      const buildings = await Building.create(
        [
          {
            ownerId: owners[0]._id,
            name: "Dãy trọ An Phú",
            address: "Trần Phú, Hà Đông, Hà Nội",
            description: "Khu trọ sinh viên gần PTIT",
            electricityPrice: 3800,
            waterPrice: 25000,
          },
          {
            ownerId: owners[0]._id,
            name: "Dãy trọ Minh Khai",
            address: "Nguyễn Trãi, Thanh Xuân, Hà Nội",
            description: "Khu trọ đầy đủ tiện nghi",
            electricityPrice: 4000,
            waterPrice: 25000,
          },
          {
            ownerId: owners[1]._id,
            name: "Dãy trọ Green House",
            address: "Xuân Thủy, Cầu Giấy, Hà Nội",
            description: "Khu trọ an ninh, giờ giấc tự do",
            electricityPrice: 3500,
            waterPrice: 20000,
          },
        ],
        { session, ordered: true }
      );

      const roomData = [
        [0, "A101", 22, 2800000, "occupied"],
        [0, "A102", 25, 3200000, "occupied"],
        [0, "A103", 20, 2500000, "available"],
        [0, "A201", 28, 3500000, "available"],
        [0, "A202", 24, 3000000, "available"],
        [0, "A203", 26, 3300000, "maintenance"],

        [1, "B101", 22, 3000000, "occupied"],
        [1, "B102", 26, 3500000, "occupied"],
        [1, "B103", 20, 2700000, "available"],
        [1, "B201", 30, 4000000, "available"],
        [1, "B202", 25, 3400000, "maintenance"],

        [2, "C101", 25, 3800000, "occupied"],
        [2, "C102", 23, 3200000, "available"],
        [2, "C201", 30, 4500000, "available"],
        [2, "C202", 28, 4200000, "available"],
      ];

      const descriptions = [
        "Phòng thoáng mát, có cửa sổ và điều hòa.",
        "Đầy đủ nội thất cơ bản, có bình nóng lạnh.",
        "Có khu vực nấu ăn và nhà vệ sinh riêng.",
        "Gần trường học, chợ và bến xe buýt.",
        "Không gian yên tĩnh, phù hợp sinh viên.",
      ];

      const rooms = await Room.create(
        roomData.map(
          ([buildingIndex, roomNumber, area, price, status], index) => ({
            buildingId: buildings[buildingIndex]._id,
            roomNumber,
            floor: Number(roomNumber[1]),
            area,
            price,
            maxOccupants: area >= 28 ? 3 : 2,
            status,
            description: descriptions[index % descriptions.length],
            images: [],
          })
        ),
        { session, ordered: true }
      );

      const occupiedRooms = rooms.filter(
        (room) => room.status === "occupied"
      );

      const contracts = await Contract.create(
        occupiedRooms.map((room, index) => {
          const building = buildings.find(
            (item) => item._id.equals(room.buildingId)
          );

          return {
            roomId: room._id,
            tenantId: tenants[index]._id,
            ownerId: building.ownerId,
            startDate: monthDate(-3),
            endDate:
              index === 0
                ? addDays(now, 15)
                : monthDate(8),
            monthlyRent: room.price,
            deposit: room.price,
            status: "active",
            note: "Hợp đồng mẫu phục vụ trình diễn hệ thống",
          };
        }),
        { session, ordered: true }
      );

      const readings = [];
      const invoices = [];

      for (let i = 0; i < contracts.length; i++) {
        const contract = contracts[i];
        const room = occupiedRooms[i];

        const building = buildings.find(
          (item) => item._id.equals(room.buildingId)
        );

        let electricityOld = 100 + i * 50;
        let waterOld = 20 + i * 10;

        for (let offset = -3; offset <= 0; offset++) {
          const period = monthDate(offset);
          const month = period.getMonth() + 1;
          const year = period.getFullYear();

          const electricityUsage =
            65 + i * 8 + (offset + 3) * 5;

          const waterUsage =
            4 + i + ((offset + 3) % 2);

          const electricityNew =
            electricityOld + electricityUsage;

          const waterNew = waterOld + waterUsage;

          const electricityFee =
            electricityUsage * building.electricityPrice;

          const waterFee =
            waterUsage * building.waterPrice;

          const roomFee = contract.monthlyRent;
          const otherFee = 100000;

          const totalAmount =
            roomFee +
            electricityFee +
            waterFee +
            otherFee;

          let status;
          let dueDate;
          let paidAt = null;

          if (offset === 0) {
            status = "unpaid";
            dueDate = addDays(now, 7);
          } else if (offset === -1 && i % 2 === 0) {
            status = "overdue";
            dueDate = monthDate(offset, 10);
          } else {
            status = "paid";
            dueDate = monthDate(offset, 10);
            paidAt = monthDate(offset, 8);
          }

          readings.push({
            roomId: room._id,
            month,
            year,
            electricityOld,
            electricityNew,
            waterOld,
            waterNew,
            note: "Chỉ số điện nước mẫu",
          });

          invoices.push({
            contractId: contract._id,
            roomId: room._id,
            tenantId: contract.tenantId,
            month,
            year,
            roomFee,
            electricityFee,
            waterFee,
            otherFee,
            totalAmount,
            dueDate,
            paidAt,
            status,
            note: "Hóa đơn mẫu",
          });

          electricityOld = electricityNew;
          waterOld = waterNew;
        }
      }

      await MeterReading.create(readings, { session, ordered: true });
      await Invoice.create(invoices, { session, ordered: true });

      const maintenanceData = [
        [0, "Kiểm tra vòi nước", "Vòi nước bị rỉ nhẹ.", "medium", "pending"],
        [1, "Sửa điều hòa", "Điều hòa làm lạnh yếu.", "high", "processing"],
        [2, "Thay bóng đèn", "Bóng đèn phòng bị hỏng.", "low", "completed"],
        [3, "Kiểm tra cửa phòng", "Khóa cửa hoạt động không ổn định.", "medium", "pending"],
        [4, "Sửa bình nóng lạnh", "Bình nóng lạnh không hoạt động.", "high", "processing"],
        [0, "Kiểm tra quạt điện", "Quạt phát ra tiếng ồn.", "low", "completed"],
      ];

      await Maintenance.create(
        maintenanceData.map(
          ([index, title, description, priority, status]) => ({
            roomId: occupiedRooms[index]._id,
            tenantId: tenants[index]._id,
            title,
            description,
            priority,
            status,
            images: [],
            ownerNote:
              status === "completed"
                ? "Đã kiểm tra và sửa chữa hoàn tất"
                : status === "processing"
                ? "Đang liên hệ kỹ thuật viên"
                : "",
            completedAt:
              status === "completed"
                ? addDays(now, -1)
                : null,
          })
        ),
        { session, ordered: true }
      );

      const availableRooms = rooms.filter(
        (room) => room.status === "available"
      );

      const roomOwner = (room) =>
        buildings.find(
          (building) => building._id.equals(room.buildingId)
        ).ownerId;

      await Contact.create(
        [
          {
            roomId: availableRooms[0]._id,
            ownerId: roomOwner(availableRooms[0]),
            type: "contact",
            name: "Nguyễn Văn Bình",
            phone: "0903000001",
            message: "Tôi muốn hỏi thêm thông tin về phòng trọ.",
            status: "new",
          },
          {
            roomId: availableRooms[1]._id,
            ownerId: roomOwner(availableRooms[1]),
            type: "contact",
            name: "Lê Minh Trang",
            phone: "0903000002",
            message: "Phòng này có thể đến xem trực tiếp không?",
            status: "contacted",
          },
          {
            roomId: availableRooms[2]._id,
            ownerId: roomOwner(availableRooms[2]),
            type: "contact",
            name: "Trần Văn Long",
            phone: "0903000003",
            message: "Tôi muốn biết thêm thông tin về tiền điện nước.",
            status: "closed",
          },
          {
            roomId: availableRooms[3]._id,
            ownerId: roomOwner(availableRooms[3]),
            tenantId: tenants[5]._id,
            type: "rental",
            name: tenants[5].fullName,
            phone: tenants[5].phone,
            message: "Tôi muốn đăng ký thuê phòng này.",
            status: "new",
          },
          {
            roomId: availableRooms[4]._id,
            ownerId: roomOwner(availableRooms[4]),
            tenantId: tenants[5]._id,
            type: "rental",
            name: tenants[5].fullName,
            phone: tenants[5].phone,
            message: "Tôi muốn được tư vấn thêm về hợp đồng thuê.",
            status: "contacted",
          },
        ],
        { session, ordered: true }
      );
    });

    console.log("\nSEED DEMO SUCCESS\n");

    for (const model of models) {
      console.log(
        `${model.modelName}: ${await model.countDocuments()}`
      );
    }

    console.log("\nOwner accounts:");
    console.log("demo.owner1@example.com");
    console.log("demo.owner2@example.com");

    console.log("\nTenant accounts:");

    for (let i = 1; i <= 6; i++) {
      console.log(`demo.tenant${i}@example.com`);
    }
  } catch (error) {
    console.error("SEED DEMO FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    if (session) {
      await session.endSession();
    }

    await mongoose.disconnect();
  }
};

seedDemo();
