import React from "react";
import { useTranslation } from "react-i18next";

const MapContainer = ({ currentMapUrl }) => {
	const { t } = useTranslation("pages");
	return (
		<div className="bg-white border border-gray-300 rounded-lg overflow-hidden h-full">
			<iframe
				src={currentMapUrl}
				className="w-full h-full"
				allowFullScreen=""
				loading="lazy"
				referrerPolicy="no-referrer-when-downgrade"
				title={t("marketSystem.mapTitle")}
			></iframe>
		</div>
	);
};

export default MapContainer;
