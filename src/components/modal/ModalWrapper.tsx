import { useEffect, useState } from "react";
import Modal from "./Modal";

export const ModalWrapper = () => {
    const [key, setKey] = useState(() => window.components?.modal?.key || null);
    const [modalData, setModalData] = useState(
        window.components?.modal?.data || {}
    );

    useEffect(() => {
        const handleModal = () => {
            setKey(window.components.modal.key);
            setModalData(window.components.modal.data);
        };
        window.addEventListener('modal', handleModal);

        return () => window.removeEventListener('modal', handleModal);
    }, []);

    const showHeader = key === 'add-to-basket' || key === 'quick-buy';

    return <Modal contentKey={key} data={modalData} showHeader={showHeader} />;
};
