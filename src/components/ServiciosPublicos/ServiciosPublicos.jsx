import { useNavigate } from "react-router-dom";
import CountrySearch from "../CountrySearch/CountrySearch";
import banner from "/img/recargas-banner.svg"; 

import "./serviciosPublicos.css";

export default function ServiciosPublicos() {
    const navigate = useNavigate();

    const handleCountryChange = (country) => {
        navigate(`/tarjetaDeRegalo/${country.code}`);
    };

    return (
        <div className="country-info">
            <div className="country-details">
                <img src={banner} alt="" className="country-banner" />
                <h2>Servicios Públicos</h2>
                <p>¡Descubre los servicios públicos disponibles en tu país!</p>
                    <CountrySearch
                    onSelect={handleCountryChange}
                    placeholder="Buscar País"
                />
            </div>
        </div>
    )

}