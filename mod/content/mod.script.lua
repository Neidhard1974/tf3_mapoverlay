function data()
    return {postRunFn=function(_,config,params)
        local rep=api.res.terrainMaterialTypeRep
        for id in pairs(rep.getAll(true)) do
            local mat=rep.get(id)
            if mat and mat.detailSize and mat.detailSize>0 then
                mat.overlayTexture="neidhard_tf3_mapoverlay::/terrain/maps.dds"
                mat.overlaySize=@@TAG@@/4096
                mat.overlayStrength=0
            end
        end
    end}
end