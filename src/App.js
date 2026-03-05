import { useState } from "react";
import axios from "axios";
import "./App.css";
import * as XLSX from "xlsx";

function App() {
  const [msg, setmsg] = useState("");
  const [status, setstatus] = useState(false);
  const [emailList, setEmailList] = useState([]);

  function handlemsg(evt) {
    setmsg(evt.target.value);
  }

  function handlefile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      const data = e.target.result;
      const workbook = XLSX.read(data, { type: "array" });

      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Read emails from first column
      const emaillist = XLSX.utils.sheet_to_json(worksheet, { header: "A" });

      const totalemail = emaillist
        .map((item) => item.A)
        .filter((email) => email); // remove empty rows

      setEmailList(totalemail);
    };

    reader.readAsArrayBuffer(file);
  }

  function send() {
    if (emailList.length === 0) {
      alert("Please upload email list first");
      return;
    }

    setstatus(true);

    axios
      .post("http://localhost:5000/sendemail", {
        msg: msg,
        emails: emailList,
      })
      .then(function (res) {
        if (res.data === true) {
          alert("Email sent successfully");
        } else {
          alert("Failed to send emails");
        }
        setstatus(false);
      })
      .catch((err) => {
        console.log(err);
        alert("Error sending email");
        setstatus(false);
      });
  }

  return (
    <div>
      <div className="bg-blue-950 text-white text-center">
        <h1 className="text-2xl font-medium px-5 py-3">BulkMail</h1>
      </div>

      <div className="bg-blue-800 text-white text-center">
        <h1 className="font-medium px-5 py-3">
          We can help your business with sending multiple emails at once
        </h1>
      </div>

      <div className="bg-blue-600 text-white text-center">
        <h1 className="font-medium px-5 py-3">Upload Excel File</h1>
      </div>

      <div className="bg-blue-400 flex flex-col items-center text-black px-5 py-3">
        <textarea
          onChange={handlemsg}
          value={msg}
          className="w-[80%] h-32 py-2 outline-none px-2 border border-black rounded-md"
          placeholder="Enter the email text"
        ></textarea>

        <div className="flex flex-col items-center">
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handlefile}
            className="border border-dashed py-4 px-4 mt-5 mb-5"
          />

          <p className="font-medium">
            Total emails in the file: {emailList.length}
          </p>

          <button
            onClick={send}
            disabled={status}
            className="bg-blue-950 py-2 px-4 text-white font-medium rounded-md mt-4"
          >
            {status ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;