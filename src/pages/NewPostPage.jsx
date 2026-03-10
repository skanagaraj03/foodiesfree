import { useState } from "react";
import { createPost, createPostContact, uploadImageToCloudinary } from "../lib/api";

export default function NewPostPage() {
  const [form, setForm] = useState({
    type: "FREE_FOOD",
    title: "",
    description: "",
    image_file: null,
    address: "",
    state: "",
    district: "",
    city: "",
    mobile_number: "",
    availability_type: "EVERYDAY",
    day_of_week: "",
    start_time: "",
    end_time: "",
    lat: "",
    lng: ""
  });

  async function onSubmit(e) {
    e.preventDefault();
    try {
      const { mobile_number, availability_type, day_of_week, start_time, end_time, image_file, ...postFields } = form;
      if (!start_time || !end_time) {
        alert("Please select both start time and end time.");
        return;
      }
      if (availability_type === "PARTICULAR_DAY" && !day_of_week) {
        alert("Please select the day.");
        return;
      }
      if (!image_file) {
        alert("Please choose an image.");
        return;
      }

      const imageUrl = await uploadImageToCloudinary(image_file);

      const timingLine =
        availability_type === "EVERYDAY"
          ? `Timing: Everyday, ${start_time} - ${end_time}`
          : `Timing: ${day_of_week}, ${start_time} - ${end_time}`;

      const postId = await createPost({
        ...postFields,
        description: `${postFields.description}\n\n${timingLine}`,
        image_url: imageUrl,
        food_time: null,
        lat: form.lat ? Number(form.lat) : null,
        lng: form.lng ? Number(form.lng) : null,
        status: "pending"
      });

      await createPostContact(postId, mobile_number);
      alert("Post submitted for admin approval.");
      setForm((prev) => ({
        ...prev,
        title: "",
        description: "",
        image_file: null,
        address: "",
        mobile_number: "",
        availability_type: "EVERYDAY",
        day_of_week: "",
        start_time: "",
        end_time: "",
        lat: "",
        lng: ""
      }));
    } catch (error) {
      alert(error?.message || "Failed to submit post.");
    }
  }

  return (
    <section>
      <div className="page-head">
        <h2>Add New Food Location</h2>
        <p>Signed-in users can submit locations. Admin approval is required before public visibility.</p>
      </div>

      <div className="panel">
        <form onSubmit={onSubmit} className="form-grid">
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="FREE_FOOD">Free Food</option>
            <option value="CHEAP_FOOD">Cheap Food</option>
          </select>
          <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input
            required
            type="file"
            accept="image/*"
            onChange={(e) => setForm({ ...form, image_file: e.target.files?.[0] || null })}
          />
          <textarea required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
          <input required placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <input required placeholder="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input
            required
            type="tel"
            placeholder="Mobile Number (Visible only to Admin)"
            value={form.mobile_number}
            onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
          />
          <select
            value={form.availability_type}
            onChange={(e) => setForm({ ...form, availability_type: e.target.value, day_of_week: "" })}
          >
            <option value="EVERYDAY">Everyday</option>
            <option value="PARTICULAR_DAY">Particular Day</option>
          </select>
          {form.availability_type === "PARTICULAR_DAY" ? (
            <select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}>
              <option value="">Select Day</option>
              <option value="Monday">Monday</option>
              <option value="Tuesday">Tuesday</option>
              <option value="Wednesday">Wednesday</option>
              <option value="Thursday">Thursday</option>
              <option value="Friday">Friday</option>
              <option value="Saturday">Saturday</option>
              <option value="Sunday">Sunday</option>
            </select>
          ) : null}
          <input
            required
            type="time"
            value={form.start_time}
            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
          />
          <input
            required
            type="time"
            value={form.end_time}
            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
          />
          <input placeholder="Latitude" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
          <input placeholder="Longitude" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} />
          <div><button className="btn btn-primary">Submit</button></div>
        </form>
      </div>
    </section>
  );
}
