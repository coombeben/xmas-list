import React, {useState, useEffect} from "react";
import {fetchOtherUsersLists, purchaseItem, deletePurchase} from "../services/api";
import {renderDescription} from "../services/utils";

const OtherUsersListsPage = () => {
    const [otherUsersLists, setOtherUsersLists] = useState([]);
    const [filter, setFilter] = useState("all");

    const FILTERS = [
        {key: "all", label: "All items"},
        {key: "available", label: "Still available"},
        {key: "mine", label: "Bought by me"},
    ];

    const currentUserId = sessionStorage.getItem('userId');

    const matchesFilter = (item) => {
        if (filter === "available") return item.purchased_by_user_id === null;
        if (filter === "mine") {
            return item.purchased_by_user_id !== null && item.purchased_by_user_id.toString() === currentUserId;
        }
        return true;
    };

    useEffect(() => {
        loadOtherUsersLists();
    }, []);

    const loadOtherUsersLists = async () => {
        try {
            const data = await fetchOtherUsersLists();
            setOtherUsersLists(data);
        } catch (error) {
            console.error("Error fetching other users' lists:", error);
        }
    };

    const handlePurchaseItem = async (itemId) => {
        try {
            await purchaseItem(itemId);
            loadOtherUsersLists(); // Refresh the lists to update purchase status
        } catch (error) {
            console.error("Error marking item as purchased:", error);
        }
    };

    const handleDeletePurchase = async (itemId) => {
        try {
            await deletePurchase(itemId);
            loadOtherUsersLists(); // Refresh the lists to update purchase status
        } catch (error) {
            console.error("Error deleting purchase:", error);
        }
    };

    return (
        <div className="pt-3 px-3">
        <div className="btn-group mb-3" role="group" aria-label="Filter items">
            {FILTERS.map(f => (
                <button
                    key={f.key}
                    type="button"
                    className={`btn ${filter === f.key ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setFilter(f.key)}
                >
                    {f.label}
                </button>
            ))}
        </div>
        <div className="row">
            {otherUsersLists.map(user => {
                const visibleItems = user.items.filter(matchesFilter);
                return (
                <div
                    key={user.user_id}
                    className="col-12 col-md-6 col-lg-4 mb-4"
                >
                    <div className="card shadow">
                        <div className="card-header">{user.username}'s list</div>
                        <ul className="list-group list-group-flush">
                            {visibleItems.length === 0 && (
                                <li className="list-group-item text-muted fst-italic">
                                    {user.items.length === 0
                                        ? "No items on this list."
                                        : filter === "mine"
                                            ? "You haven't bought anything from this list."
                                            : "No items on this list are still available."}
                                </li>
                            )}
                            {visibleItems.map(item => (
                                <li
                                    key={item.item_id}
                                    className="list-group-item d-flex justify-content-between align-items-center"
                                >
                                    <div className="d-flex flex-column me-2" style={{ maxWidth: '70%' }}>
                                        <strong>{item.name}</strong>
                                        <small className="text-muted">{renderDescription(item.description)}</small>
                                        {item.purchased_by && (
                                            <div>
                                                <span>Purchased by: </span>
                                                <strong>{item.purchased_by}</strong>
                                            </div>
                                        )}
                                    </div>
                                    <div className="d-flex flex-column ms-2">
                                        {item.purchased_by_user_id !== null && item.purchased_by_user_id.toString() === sessionStorage.getItem('userId') ? (
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDeletePurchase(item.item_id)}
                                            >
                                                Cancel purchase
                                            </button>
                                        ) : item.purchased_by_user_id === null ? (
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => handlePurchaseItem(item.item_id)}
                                            >
                                                Mark as purchased
                                            </button>
                                        ) : (
                                            <></>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                );
            })}
        </div>
        </div>
    );
};

export default OtherUsersListsPage;
