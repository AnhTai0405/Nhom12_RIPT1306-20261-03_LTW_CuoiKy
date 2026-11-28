import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useParams, useLocation } from "react-router-dom";
import { getPublicRoomById } from "../../api/publicApi";
import RoomGallery from "../../components/public/RoomGallery";
import RoomDetail from "../../components/public/RoomDetail";
import ContactForm from "../../components/public/ContactForm";
import RentalRequestForm from "../../components/public/RentalRequestForm";
import "./PublicRoomDetail.css";

const PublicRoomDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const backPath = location.pathname.startsWith("/tenant/")
    ? "/tenant/find-room"
    : "/";

  const [{ room, loading, error, notFound }, setState] =
    useState({
      room: null,
      loading: true,
      error: "",
      notFound: false,
    });

  useEffect(() => {
    const controller = new AbortController();

    const loadRoom = async () => {
      setState({
        room: null,
        loading: true,
        error: "",
        notFound: false,
      });

      try {
        const body = await getPublicRoomById(id, {
          signal: controller.signal,
        });

        setState({
          room: body.data,
          loading: false,
          error: "",
          notFound: false,
        });
      } catch (err) {
        if (err.code === "ERR_CANCELED") return;

        const status = err.response?.status;
        const isMissing = status === 404 || status === 400;

        setState({
          room: null,
          loading: false,
          notFound: isMissing,
          error: isMissing
            ? ""
            : err.response?.data?.message ||
              "Không tải được thông tin phòng.",
        });
      }
    };

    loadRoom();

    return () => controller.abort();
  }, [id]);

  return (
    <section className="room-detail-page">
      <Link
        to={backPath}
        className="room-detail-page__back"
      >
        ← Quay lại danh sách phòng
      </Link>

      {loading && (
        <p role="status">Đang tải thông tin phòng...</p>
      )}

      {!loading && notFound && (
        <div
          role="alert"
          className="room-detail-page__message"
        >
          <h1>Không tìm thấy phòng</h1>
          <p>Phòng không tồn tại hoặc đã có người thuê.</p>
        </div>
      )}

      {!loading && error && (
        <p
          role="alert"
          className="room-detail-page__message"
        >
          {error}
        </p>
      )}

      {!loading && room && (
        <div className="room-detail-page__layout">
          <RoomGallery
            images={room.images}
            alt={`Ảnh phòng ${room.roomNumber}`}
          />

          <div className="room-detail-page__side">
            <RoomDetail room={room} />

            <RentalRequestForm
              key={room._id}
              roomId={room._id}
            />

            {!user && (
              <ContactForm roomId={room._id} />
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default PublicRoomDetail;