import { useEffect, useState } from "react";
import axios from "axios";

const AdminResults = () => {
    const [groupedResults, setGroupedResults] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const electionId = 1;

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/vote/results/${electionId}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
                });

                // Group by position
                const grouped = {};
                response.data.results.forEach(candidate => {
                    if (!grouped[candidate.position]) {
                        grouped[candidate.position] = [];
                    }
                    grouped[candidate.position].push(candidate);
                });

                setGroupedResults(grouped);
            } catch (err) {
                setError("Failed to fetch results");
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, []);

    const handleExport = (type) => {
        const url = `http://localhost:5000/api/vote/export/${type}/${electionId}`;
        window.open(url, "_blank");
    };

    if (loading) return <p>Loading results...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">🗳️ Election Results</h2>

            <div className="flex gap-3 mb-6">
                <button onClick={() => handleExport("csv")} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">Export CSV</button>
                <button onClick={() => handleExport("pdf")} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">Export PDF</button>
                <button onClick={() => handleExport("image")} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded">Export Image</button>
            </div>

            {Object.keys(groupedResults).length === 0 ? (
                <p>No results available yet.</p>
            ) : (
                Object.entries(groupedResults).map(([position, candidates]) => {
                    const totalVotes = candidates.reduce((sum, c) => sum + c.vote_count, 0) || 1;

                    return (
                        <div key={position} className="mb-8">
                            <h3 className="text-2xl font-semibold mb-4 text-gray-800">{position}</h3>

                            <div className="space-y-4">
                                {candidates.map(candidate => {
                                    const percentage = ((candidate.vote_count / totalVotes) * 100).toFixed(1);

                                    return (
                                        <div key={candidate.id} className="bg-white p-4 rounded shadow">
                                            <div className="flex justify-between mb-1">
                                                <span className="font-medium">{candidate.name}</span>
                                                <span className="text-gray-600">{candidate.vote_count} votes ({percentage}%)</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-3">
                                                <div
                                                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <p className="mt-3 text-sm text-gray-500">Total votes: {totalVotes}</p>
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default AdminResults;
