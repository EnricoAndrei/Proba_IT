import "./main.css"
import Acel_Logo from "../../assets/logo_IT.svg"
import Acea_Rama_Desktop from "../../assets/rama-desktop.png"
import Acea_Rama_Tableta from "../../assets/rama-tableta.png"
import Acea_Rama_Telefon from "../../assets/rama-telefon.png"

export default function MainPage(){

    return(
        <div className = "main-container">
            <div className="Top-container">
                <picture className="rama-picture">
                <source media="(max-width: 767px)" srcSet={Acea_Rama_Telefon} />
                <source media="(max-width: 1024px)" srcSet={Acea_Rama_Tableta} />
                <img src={Acea_Rama_Desktop} alt="" className="rama-default" />
            </picture>
                <div className="Center-container">
                    <img src = {Acel_Logo} alt="Logo IT" className = "Acel-Logo" />  
                <div className = "title-wrapper"> 
                    <p>
                        VLOGS
                    </p>
                </div>
                </div>
            </div>
            <div className="Lower-container">
                <p className="Info-wrapper">
                    Bine ai venit la platforma de vloguri a departamentului de IT!
                </p>
            </div>
        </div>
    )
}