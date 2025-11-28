import { useEffect, useState } from "react";
import StatisticsChart from "../../components/ecommerce/StatisticsChart";
import PageMeta from "../../components/common/PageMeta";

// ===========================
// TYPES
// ===========================
interface IotRecord {
  id: string;
  user_id: number;
  Patient_Name: string;
  Email: string;
  Age: number;
  heart_rate: number;
  respiratory_rate: number;
  body_temperature: number;
  oxygen_saturation: number;
  systolic_bp: number;
  diastolic_bp: number;
  risk_label: string;
  alert_message: string;
  recommended_action: string;
  monitoring_suggestion: string;
  escalation_advice: string;
  timestamp: number;
}

interface FormState {
  user_id: string;
  Patient_Name: string;
  Email: string;
  Age: string;
  heart_rate: string;
  respiratory_rate: string;
  body_temperature: string;
  oxygen_saturation: string;
  systolic_bp: string;
  diastolic_bp: string;
}

export default function Home() {

  // FORM STATE
  const [formData, setFormData] = useState<FormState>({
    user_id: "",
    Patient_Name: "",
    Email: "",
    Age: "",
    heart_rate: "",
    respiratory_rate: "",
    body_temperature: "",
    oxygen_saturation: "",
    systolic_bp: "",
    diastolic_bp: "",
  });

  const [statusMsg, setStatusMsg] = useState<string>("");
  const [iotData, setIotData] = useState<IotRecord[]>([]);

  // INPUT RANGES (DEFAULT TABLE)
  const inputRanges: Record<string, { min: number; max: number; note: string }> = {
    Age: { min: 1, max: 120, note: "Valid range: 1–120 years" },
    heart_rate: { min: 40, max: 180, note: "Normal: 60–100 bpm" },
    respiratory_rate: { min: 8, max: 40, note: "Normal: 12–20 breaths/min" },
    body_temperature: { min: 30, max: 45, note: "Normal: 36.1–37.5 °C" },
    oxygen_saturation: { min: 50, max: 100, note: "Normal: 95–100%" },
    systolic_bp: { min: 70, max: 200, note: "Normal: 90–120 mmHg" },
    diastolic_bp: { min: 40, max: 120, note: "Normal: 60–80 mmHg" },
  };

  // HANDLE INPUT CHANGE
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // POST → XANO
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setStatusMsg("Submitting...");

    const payload = {
      user_id: Number(formData.user_id),
      Patient_Name: formData.Patient_Name,
      Email: formData.Email,
      Age: Number(formData.Age),
      heart_rate: Number(formData.heart_rate),
      respiratory_rate: Number(formData.respiratory_rate),
      body_temperature: Number(formData.body_temperature),
      oxygen_saturation: Number(formData.oxygen_saturation),
      systolic_bp: Number(formData.systolic_bp),
      diastolic_bp: Number(formData.diastolic_bp),
    };

    try {
      await fetch(
        "https://x8ki-letl-twmt.n7.xano.io/api:5GbqGlNW/iot/ingest_record",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      setStatusMsg("Record saved successfully ✔");

      setFormData({
        user_id: "",
        Patient_Name: "",
        Email: "",
        Age: "",
        heart_rate: "",
        respiratory_rate: "",
        body_temperature: "",
        oxygen_saturation: "",
        systolic_bp: "",
        diastolic_bp: "",
      });

      loadIotRecords();
    } catch (err) {
      console.error(err);
      setStatusMsg("Error saving record ❌");
    }
  };

  // GET ALL DATA
  const loadIotRecords = async (): Promise<void> => {
    try {
      const res = await fetch(
        "https://x8ki-letl-twmt.n7.xano.io/api:5GbqGlNW/iot_record"
      );
      const data = await res.json();
      setIotData(data);
    } catch (err) {
      console.error("Fetch Error:", err);
    }
  };

  useEffect(() => {
    loadIotRecords();
  }, []);

  // GROUP BY EMAIL
  const groupedData: Record<string, IotRecord[]> = iotData.reduce(
    (groups, row) => {
      if (!groups[row.Email]) groups[row.Email] = [];
      groups[row.Email].push(row);
      return groups;
    },
    {} as Record<string, IotRecord[]>
  );

  // COLORS BASED ON RISK
  const riskColor = (risk: string): string => {
    switch (risk) {
      case "Normal":
        return "text-green-700 font-bold";
      case "Low Alert":
        return "text-yellow-700 font-bold";
      case "Moderate Alert":
        return "text-orange-700 font-bold";
      case "High Alert":
        return "text-red-700 font-bold";
      case "Critical":
        return "text-purple-700 font-extrabold";
      default:
        return "";
    }
  };

  // PRINT FUNCTION
  const handlePrint = (email: string) => {
    const printContents = document.getElementById(`print-${email}`)?.innerHTML;
    const logoURL = "https://cdn-icons-png.flaticon.com/512/2966/2966486.png";

    const printWindow = window.open("", "_blank");
    printWindow?.document.write(`
      <html>
        <head>
          <title>Patient Report</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 8px; border: 1px solid #ccc; }
            .header { text-align: center; margin-bottom: 20px; }
            .header img { width: 80px; }
            h2 { text-align: center; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="${logoURL}" />
            <h2>Patient IoT Health Report</h2>
          </div>
          ${printContents}
        </body>
      </html>
    `);
    printWindow?.document.close();
    printWindow?.print();
  };

  // ==========================================================
  // UI
  // ==========================================================
  return (
    <>
      <PageMeta title="IoT Dashboard" description="IoT Monitoring Dashboard with Xano" />

      {/* 🌈 Gradient Background */}
      <div className="min-h-screen p-6 md:p-10 bg-gradient-to-br from-blue-100 via-purple-100 to-indigo-200 dark:from-gray-900 dark:via-gray-800 dark:to-black">

        <div className="grid grid-cols-12 gap-4 md:gap-6">

          {/* CHART */}
          <div className="col-span-12">
            <StatisticsChart />
          </div>

          {/* FORM */}
          <div className="col-span-12">
            <div className="p-6 rounded-2xl shadow-xl bg-white/80 backdrop-blur-md dark:bg-gray-800/70">
              <h2 className="mb-4 text-2xl font-bold text-indigo-700">Manual IoT Data Entry</h2>

              <form onSubmit={handleSubmit} className="space-y-4">

                {/* INPUT FIELDS WITH RANGE + INFO TEXT */}
                {[
                  ["user_id", "User ID", "number"],
                  ["Patient_Name", "Patient Name", "text"],
                  ["Email", "Email", "email"],
                  ["Age", "Age", "number"],
                  ["heart_rate", "Heart Rate (bpm)", "number"],
                  ["respiratory_rate", "Respiratory Rate", "number"],
                  ["body_temperature", "Body Temperature (°C)", "number"],
                  ["oxygen_saturation", "SpO₂ (%)", "number"],
                  ["systolic_bp", "Systolic BP", "number"],
                  ["diastolic_bp", "Diastolic BP", "number"],
                ].map(([key, label, type]) => (
                  <div key={key}>
                    <label className="block mb-1 font-medium">{label}</label>

                    <input
                      type={type}
                      name={key}
                      value={formData[key as keyof FormState]}
                      onChange={handleChange}
                      min={inputRanges[key]?.min}
                      max={inputRanges[key]?.max}
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700"
                      required
                    />

                    {/* INFO NOTE */}
                    {inputRanges[key] && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        ℹ {inputRanges[key].note} (Min: {inputRanges[key].min}, Max: {inputRanges[key].max})
                      </p>
                    )}
                  </div>
                ))}

                <button className="w-full py-2 font-bold text-white bg-indigo-600 rounded-lg shadow-md">
                  Submit
                </button>
              </form>

              {statusMsg && <p className="mt-4 font-semibold text-green-600">{statusMsg}</p>}
            </div>
          </div>

          {/* TABLE */}
          <div className="col-span-12">
            <div className="p-6 rounded-2xl shadow-xl bg-white/90 backdrop-blur-lg dark:bg-gray-800/70">

              <h2 className="mb-4 text-2xl font-bold text-purple-700">
                IoT Records (Grouped by Email)
              </h2>

              <div className="space-y-10">
                {Object.keys(groupedData).map((email) => (
                  <div
                    key={email}
                    className="rounded-3xl shadow-2xl border border-indigo-300 bg-gradient-to-br from-white to-indigo-50 dark:from-gray-800 dark:to-gray-900 p-5"
                  >
                    {/* HEADER */}
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold text-indigo-700">📧 {email}</h3>

                      <button
                        onClick={() => handlePrint(email)}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-md"
                      >
                        Print Report
                      </button>
                    </div>

                    {/* PRINT CONTENT */}
                    <div id={`print-${email}`}>
                      <table className="min-w-full text-sm border border-gray-300 rounded-lg overflow-hidden">
                        <thead className="bg-indigo-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                          <tr>
                            <th className="p-2">Patient</th>
                            <th className="p-2">Age</th>
                            <th className="p-2">HR</th>
                            <th className="p-2">Temp</th>
                            <th className="p-2">Resp</th>
                            <th className="p-2">SpO₂</th>
                            <th className="p-2">Sys</th>
                            <th className="p-2">Dia</th>
                            <th className="p-2">Risk</th>
                            <th className="p-2">Alert</th>
                            <th className="p-2">Recommendation</th>
                            <th className="p-2">Monitoring</th>
                            <th className="p-2">Escalation</th>
                            <th className="p-2">Timestamp</th>
                          </tr>
                        </thead>

                        <tbody>
                          {groupedData[email].map((row) => (
                            <tr
                              key={row.id}
                              className="border-b hover:bg-indigo-50 dark:hover:bg-gray-700 transition"
                            >
                              <td className="p-2">{row.Patient_Name}</td>
                              <td className="p-2">{row.Age}</td>
                              <td className="p-2">{row.heart_rate}</td>
                              <td className="p-2">{row.body_temperature}</td>
                              <td className="p-2">{row.respiratory_rate}</td>
                              <td className="p-2">{row.oxygen_saturation}</td>
                              <td className="p-2">{row.systolic_bp}</td>
                              <td className="p-2">{row.diastolic_bp}</td>

                              <td className={`p-2 ${riskColor(row.risk_label)}`}>
                                {row.risk_label}
                              </td>

                              <td className="p-2">{row.alert_message}</td>
                              <td className="p-2">{row.recommended_action}</td>
                              <td className="p-2">{row.monitoring_suggestion}</td>
                              <td className="p-2">{row.escalation_advice}</td>

                              <td className="p-2">
                                {row.timestamp
                                  ? new Date(row.timestamp).toLocaleString()
                                  : ""}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>
      </div>
    </>
  );
}
