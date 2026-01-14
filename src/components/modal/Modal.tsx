import { lazy, Suspense, useEffect } from 'react';

const Modal = ({
    contentKey,
    data,
    showHeader
}: {
    contentKey: string;
    data?: any;
    showHeader?: boolean;
}) => {
    
    useEffect(() => {
        // Update modal header visibility based on showHeader prop (tenant-agnostic)
        const modalHeader = document.getElementById('modal-header');
        
        if (modalHeader && showHeader) {
            modalHeader.classList.remove('hidden');
        } else if (modalHeader) {
            modalHeader.classList.add('hidden');
        }
    }, [showHeader]);

    switch (contentKey) {                
        case 'wordle-gameover':
            const WordleGameOver = lazy(
                () => import('./WordleGameOverModal.tsx')
            );
            return (
                <Suspense>
                    <WordleGameOver data={data} />
                </Suspense>
            );
        // case 'add-to-basket':
        //     const AddToBasketModal = lazy(
        //         () => import('./Product/AddToBasketModal.tsx')
        //     );
        //     return (
        //         <Suspense>
        //             <AddToBasketModal data={data} />
        //         </Suspense>
        //     );
        default:
            return null;
    }
};

export default Modal