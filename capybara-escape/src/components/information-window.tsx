import Button from "./button";

function InformationWindow({
  onClose,
  message,
}: {
  onClose: () => void;
  message: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.45)",
        zIndex: 60,
      }}
    >
      <div className="bg-white rounded-md p-6 max-w-md text-center">
        <p className="text-gray-800 mb-4">{message}</p>
        <div className="flex justify-center">
          <Button theme="green" type="button" onClick={onClose}>
            OK
          </Button>
        </div>
      </div>
    </div>
  );
}

export default InformationWindow;
