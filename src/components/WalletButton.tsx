import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

export const WalletButton = () => {
    return (
        <div className="wallet-button-wrapper">
            <WalletMultiButton className="!bg-primary !font-['Outfit'] hover:!bg-primary/80 !h-9 !px-4 !rounded-xl !text-sm" />
        </div>
    );
};
