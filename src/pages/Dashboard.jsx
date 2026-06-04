import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [electionStatus, setElectionStatus] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedVotes, setSelectedVotes] = useState({});
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No token found");

        const { data } = await axios.get("http://localhost:5000/api/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(data.user || null);
        setCandidates(data.candidates || []);
        setElectionStatus(!!data.electionStatus);
      } catch (error) {
        console.error("Error loading dashboard:", error);
        alert("❌ Failed to load dashboard. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const groupedCandidates = candidates.reduce((acc, candidate) => {
    acc[candidate.position] = acc[candidate.position] || [];
    acc[candidate.position].push(candidate);
    return acc;
  }, {});

  const handleSelect = (position, candidateId) => {
    setSelectedVotes((prev) => ({
      ...prev,
      [position]: candidateId,
    }));
  };

  const handleSubmitVotes = async () => {
    const token = localStorage.getItem("token");
    if (!token) return alert("❌ You are not logged in.");

    const positions = Object.keys(groupedCandidates);
    const allVoted = positions.every((pos) => selectedVotes[pos]);

    if (!allVoted) {
      return alert("⚠️ Please vote for all positions.");
    }

    try {
      setSubmitting(true);

      const votes = positions.map((pos) => {
        const candidateId = selectedVotes[pos];
        const candidate = candidates.find((c) => c.id === candidateId);

        return {
          election_id: candidate?.election_id,
          candidate_id: candidateId,
        };
      });

      await axios.post(
        "http://localhost:5000/api/vote",
        { votes },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      alert("✅ Votes submitted successfully!");
      setSelectedVotes({});
    } catch (error) {
      console.error("Vote submission error:", error);
      alert(error.response?.data?.message || "❌ Failed to submit votes.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg font-semibold animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-16">
        <div className="bg-white shadow-lg rounded-3xl p-10">
          <h1 className="text-4xl font-bold text-center mb-10 text-blue-800">
            🗳️ Cast Your Vote
          </h1>

          {!electionStatus ? (
            <div className="text-center text-red-600 font-semibold">
              ⚠️ Voting is currently not active.
            </div>
          ) : user?.canVote ? (
            <>
              {Object.entries(groupedCandidates).map(([position, candidates]) => (
                <section key={position} className="mb-16">
                  <h2 className="text-2xl font-semibold mb-6 capitalize text-gray-800">
                    {position}
                  </h2>
                  <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {candidates.map((candidate) => {
                      const isSelected = selectedVotes[position] === candidate.id;
                      const candidateImg = candidate.picture
                        ? `http://localhost:5000/uploads/${candidate.picture}`
                        : "https://via.placeholder.com/100";

                      return (
                        <div
                          key={candidate.id}
                          onClick={() => handleSelect(position, candidate.id)}
                          className={`rounded-xl p-4 shadow-md text-center cursor-pointer transition-all border hover:shadow-xl ${
                            isSelected ? "bg-blue-100 border-blue-500" : "bg-white"
                          }`}
                        >
                          <img
                            src={candidateImg}
                            alt={candidate.name}
                            className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-2 border-gray-300 hover:scale-105 transition-transform"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewImage(candidateImg);
                            }}
                          />
                          <h3 className="text-lg font-semibold">{candidate.name}</h3>
                          <p className="text-sm text-gray-500">{candidate.level}</p>
                          {isSelected && (
                            <p className="text-sm mt-2 font-semibold text-blue-600">✔ Selected</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}

              <div className="flex justify-center mt-10">
                <button
                  onClick={handleSubmitVotes}
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-full shadow-lg transition disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit All Votes"}
                </button>
              </div>
            </>
          ) : (
            <div className="text-center text-red-500 font-medium mt-8">
              ❌ You are not eligible to vote.
            </div>
          )}
        </div>
      </main>

      {previewImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative">
            <img
              src={previewImage}
              alt="Preview"
              className="max-w-full max-h-[90vh] rounded-lg border-4 border-white shadow-2xl"
            />
            <button
              className="absolute top-2 right-2 bg-white text-black px-2 py-1 rounded-full font-bold"
              onClick={(e) => {
                e.stopPropagation();
                setPreviewImage(null);
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
