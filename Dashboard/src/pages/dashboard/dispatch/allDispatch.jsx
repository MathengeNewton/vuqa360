import React from "react";
import { Card } from "@material-tailwind/react";
import AllDispatchComponent from "@/widgets/components/pagecomponents/dispatch/allDispatch";


export function DispatchPageComponent() {

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <div className="w-full">       
          <AllDispatchComponent />
        </div>
      </Card>
    </div>
  );
}

export default DispatchPageComponent;
