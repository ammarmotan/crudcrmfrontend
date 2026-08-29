// 📁 Components/Table.jsx
import React from "react";
import home from "../home.module.css";

export default function Table({
    users,
    currentPage,
    totalPages,
    prevPage,
    nextPage,
    handlePageChange,
    handleEdit,
    deletedata
}) {
    return (
        <div className={home.tableContainer}>
            <div className={home.tableHeader}>
                <h2>Recent Users</h2>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Password</th>
                        <th>Image</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.length > 0 ? (
                        users.map((user) => (
                            <tr key={user._id}>
                                <td>
                                    <div className={home.userCell}>
                                        <div className={home.userAvatar}>
                                            {user.Name ? user.Name.substring(0, 2).toUpperCase() : ""}
                                        </div>
                                        <div className={home.userDetail}>
                                            <span className={home.userName}>{user.Name}</span>
                                            <span className={home.userId}>ID: {user._id}</span>
                                        </div>
                                    </div>
                                </td>
                                <td>{user.Email}</td>
                                <td>{user.Role === "Admin" ? <b>{user.Role}</b> : user.Role}</td>
                                <td>{user.Password}</td>
                                <td></td>
                                <td className={home.actionButtons}>
                                    <button className={home.viewBtn}><i className="fas fa-eye"></i></button>
                                    {user.Role === "Admin" ? (
                                        <button disabled className={home.editBtn}>
                                            <i className="fas fa-edit"></i>
                                        </button>
                                    ) : (
                                        <button
                                            className={home.editBtn}
                                            onClick={() => handleEdit(user)}
                                        >
                                            <i className="fas fa-edit"></i>
                                        </button>
                                    )}
                                    {user.Role === "Admin" ? (
                                        <button disabled className={home.deleteBtn}>
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    ) : (
                                        <button
                                            className={home.deleteBtn}
                                            onClick={() => deletedata(user._id)}
                                        >
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                                No users found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Pagination */}
            <div className={home.pagination}>
                <button onClick={prevPage} disabled={currentPage === 1}>Prev</button>
                {Array.from({ length: totalPages }, (_, i) => (
                    <button
                        key={i + 1}
                        className={currentPage === i + 1 ? home.activePage : ""}
                        onClick={() => handlePageChange(i + 1)}
                    >
                        {i + 1}
                    </button>
                ))}
                <button onClick={nextPage} disabled={currentPage === totalPages}>Next</button>
            </div>
        </div>
    );
}
