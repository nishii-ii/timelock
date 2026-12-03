import Quill from "quill";
import "quill/dist/quill.snow.css";

const editor = new Quill("#quill-test", {
  theme: "snow",
  placeholder: "Write something magical...",
  modules: {
    toolbar: [
      ["bold", "italic", "underline"],
      [{ header: [1, 2, false] }],
      [{ list: "ordered" }, { list: "bullet" }],
      ["link"]
    ]
  }
});

console.log("Quill is working!", editor);