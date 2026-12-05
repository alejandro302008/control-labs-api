
import { Request, Response } from 'express';
import { EnvironmentsService } from '../services/ambientes.service';
import { asBody } from '../utils/validators';

export class EnvironmentController {
  public static getEnvironments = async (
    _req: Request,
    res: Response
  ): Promise<void> => {
    const environments = await EnvironmentsService.getAll();

    res.status(200).json({
      success: true,
      count: environments.length,
      data: environments
    });
  };

  public static createEnvironment = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const environment = await EnvironmentsService.create(asBody(req.body));

    res.status(201).json({
      success: true,
      data: environment
    });
  };

  public static updateEnvironment = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const environment = await EnvironmentsService.update(
      String(req.params.id),
      asBody(req.body)
    );

    res.status(200).json({
      success: true,
      data: environment
    });
  };
}
