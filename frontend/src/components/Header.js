import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Header.css";
const Header = ({ title, subtitle }) => {
    const navigate = useNavigate();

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
