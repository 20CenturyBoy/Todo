import MainController from "./modules/MainController.js"
import "./styles.css";

let mainController = new MainController()
document.addEventListener("DOMContentLoaded", mainController.setupUI())