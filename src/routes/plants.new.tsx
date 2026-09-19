import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { PlantForm } from "@/components/plant-form";
import { usePlants } from "@/lib/plants";
export const Route=createFileRoute("/plants/new")({head:()=>({meta:[{title:"Add Plant — Plant Watering Timer System"},{name:"description",content:"Add a plant and create its first watering task."},{property:"og:title",content:"Add a Plant"},{property:"og:description",content:"Create a plant record and watering schedule."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary_large_image"}]}),component:AddPlant});function AddPlant(){const {addPlant}=usePlants();return <><PageHeader title="Add Plant" description="Enter the plant details to create its first watering task." action={false}/><PlantForm onSave={addPlant}/></>}
