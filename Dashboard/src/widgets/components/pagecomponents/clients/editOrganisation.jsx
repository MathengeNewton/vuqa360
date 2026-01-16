import React, { useState, useEffect } from 'react';
import {
    Card,
    Input,
    Button,
    Typography,
    Select,
    Option,
    Spinner
} from "@material-tailwind/react";

export function EditOrganisationComponent({
    formData,
    organisations,
    loading,
    handleInputChange,
    handleSubmit
}) {

    return (
        <Card color="transparent" shadow={false}>
            <form className="m-4" onSubmit={handleSubmit}>
                <div className="mb-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    <div className="col-span-1">
                        <Typography variant="h6" color="blue-gray" className="mb-3">
                            Name
                        </Typography>
                        <Input
                            size="lg"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="!border-t-blue-gray-200 focus:!border-t-gray-900"
                            labelProps={{ className: "before:content-none after:content-none" }}                            
                        />
                    </div>
                    <div className="col-span-1">
                        <Typography variant="h6" color="blue-gray" className="mb-3">
                            Organisation Type
                        </Typography>
                        <Select
                            size="lg"
                            name="type"
                            value={formData.type}
                            labelProps={{ className: "before:content-none after:content-none" }}
                            disabled
                        >
                            <Option value="CAPACCOUNT">CAP Account</Option>
                            <Option value="SUPERCAPACCOUNT">SUPER CAP Account</Option>
                        </Select>
                    </div>
                    <div className="col-span-1">
                        <Typography variant="h6" color="blue-gray" className="mb-3">
                            Parent Organisation
                        </Typography>
                        <Select
                            size="lg"
                            name="parentAgencyId"
                            value={formData.parentAgencyId}
                            labelProps={{ className: "before:content-none after:content-none" }}
                            disabled={true}
                            
                        >
                            {organisations.map((org) => (
                                <Option key={org.id} value={org.id}>{org.name}</Option>
                            ))}
                        </Select>
                    </div>
                    <div className="col-span-1">
                        <Button className="mt-6" fullWidth type="submit" disabled={loading}>
                            {loading ? <Spinner size="small" /> : 'Edit Organisation'}
                        </Button>
                    </div>
                </div>
            </form>
        </Card>
    );
}

export default EditOrganisationComponent;
