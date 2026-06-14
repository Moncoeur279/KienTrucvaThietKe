import React from "react";
import "../styles/Header.css";
const Header = ({ title, subtitle }) => {

/*    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    }; */

    return (
        <header className="grade-header">
            <div className="header-left">
                <div>
                    <h1 className="title">{title}</h1>
                    <p className="subtitle">{subtitle}</p>
                </div>
            </div>
        </header>
    );
};

export default Header;
