
import { Request, Response } from 'express';
import { UsersService } from '../services/users.service';
import { asBody } from '../utils/validators';

export class UserController {

  public static getUsers = async (
    _req: Request,
    res: Response
  ): Promise<void> => {

    const users = await UsersService.getAll();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  };

  public static createUser = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const user = await UsersService.create(asBody(req.body));

    res.status(201).json({
      success: true,
      data: user
    });
  };

  public static getUserById = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const user = await UsersService.getById(
      String(req.params.id)
    );

    res.status(200).json({
      success: true,
      data: user
    });
  };

  public static updateUser = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const user = await UsersService.update(
      String(req.params.id),
      asBody(req.body)
    );

    res.status(200).json({
      success: true,
      data: user
    });
  };

  public static deleteUser = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const user = await UsersService.softDelete(
      String(req.params.id)
    );

    res.status(200).json({
      success: true,
      message: 'Usuario desactivado (eliminación lógica).',
      data: user
    });
  };
}
