import React, { useState } from "react";
import Navbar from "../components/Navbar";

const groupedCandidates = {
  President: [
    { id: 1, name: "Alice Johnson", image: "https://via.placeholder.com/100" },
    { id: 2, name: "Bob Smith", image: "https://via.placeholder.com/100" },
  ],
  "Vice President": [
    { id: 3, name: "Charlie King", image: "https://via.placeholder.com/100" },
    { id: 4, name: "Diana Lee", image: "https://via.placeholder.com/100" },
  ],
  "General Secretary": [
    { id: 5, name: "Elena Grant", image: "https://via.placeholder.com/100" },
    { id: 6, name: "Frank Obi", image: "https://via.placeholder.com/100" },
  ],
};

const VotingPage = () => {
  const [selectedCandidates, setSelectedCandidates] = useState({});

  const handleSelect = (position, candidateId) => {
    setSelectedCandidates((prev) => ({
      ...prev,
      [position]: candidateId,
    }));
  };

  const handleVote = () => {
    const allPositions = Object.keys(groupedCandidates);
    const hasUnvoted = allPositions.some((position) => !selectedCandidates[position]);

    if (hasUnvoted) {
      alert("Please select a candidate for every position before submitting.");
      return;
    }

    console.log("Voted for:", selectedCandidates);
    alert("Your vote has been submitted successfully!");
  };

  return (
    <div className="bg-gray-100 min-h-screen pb-10">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 pt-8">
        <h1 className="text-3xl font-bold text-center mb-8">Student E-Voting</h1>

        {Object.entries(groupedCandidates).map(([position, candidates]) => (
          <div key={position} className="mb-10">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">{position}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {candidates.map((candidate) => (
                <div
                  key={candidate.id}
                  onClick={() => handleSelect(position, candidate.id)}
                  className={`cursor-pointer rounded-lg shadow p-4 flex flex-col items-center border-2 transition-all ${
                    selectedCandidates[position] === candidate.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <img
                    src={candidate.image}
                    alt={candidate.name}
                    className="w-24 h-24 rounded-full mb-3 object-cover"
                  />
                  <h3 className="text-lg font-medium">{candidate.name}</h3>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="text-center">
          <button
            onClick={handleVote}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Submit Vote
          </button>
        </div>
      </div>
    </div>
  );
};

export default VotingPage;
