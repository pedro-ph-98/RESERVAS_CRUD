import React from "react";
import "./Modal.css";

function Modal({ isOpen, title, message, onConfirm, onCancel, type }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3 className="modal-title">{title}</h3>
        <p className="modal-message">{message}</p>
        
        <div className="modal-actions">
          {type === "confirm" ? (
            <>
              <button className="btn btn-confirm" onClick={onConfirm}>Sim, confirmar</button>
              <button className="btn btn-cancel" onClick={onCancel}>Não, cancelar</button>
            </>
          ) : (
            <button className="btn btn-ok" onClick={onConfirm}>OK</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Modal;